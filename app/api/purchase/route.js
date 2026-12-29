import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { db, User, Tx, Plan, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const phone = String(b.phone), network = String(b.network);
    if (!/^0\d{10}$/.test(phone)) throw new Error('Enter an 11-digit phone number');
    if (!['MTN','AIRTEL','GLO','9MOBILE'].includes(network)) throw new Error('Choose a network');
    let amount, detail;
    if (b.type === 'data') {
      const p = await Plan.findOne({ code: String(b.plan), network, active: true });
      if (!p) throw new Error('Plan unavailable');
      amount = p.price; detail = `${network} ${p.name} to ${phone}`;
    } else {
      const n = Number(b.amount);
      if (!Number.isInteger(n) || n < 50 || n > 10000) throw new Error('Airtime must be ₦50 to ₦10,000');
      amount = n * 100; detail = `${network} airtime to ${phone}`;
    }
    const u = await User.findById(id);
    await checkSecret(u, await bcrypt.compare(String(b.pin), u.pin));
    const ref = `${id}:${String(b.key)}`; // unique, so a repeat submit cannot debit twice
    await mongoose.connection.transaction(async session => {
      const w = await User.findOneAndUpdate({ _id: id, balance: { $gte: amount } }, { $inc: { balance: -amount } }, { new: true, session });
      if (!w) throw new Error('Insufficient balance');
      // SANDBOX: nothing is sent to a network. A live provider needs a PENDING state and reconciliation.
      await Tx.create([{ user: id, ref, type: b.type === 'data' ? 'data' : 'airtime', detail, amount, before: w.balance + amount, after: w.balance, status: 'SANDBOX' }], { session });
    });
    return Response.json({ message: 'Test purchase recorded. Nothing was sent to the phone.' });
  } catch (e) {
    return Response.json({ error: e.code === 11000 ? 'Already submitted. Check your transactions.' : e.message }, { status: 400 });
  }
}

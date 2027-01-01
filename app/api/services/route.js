import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { db, User, Tx, Plan, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
import { isLive } from '@/lib/keys';
import { isAuto, verify, subscribe } from '@/lib/cable';
import { num } from '@/lib/config';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const number = String(b.number || '').trim().slice(0, 20);
    if (!/^\d{6,20}$/.test(number)) throw new Error('Enter a valid number');
    let amount, detail, auto;
    if (b.kind === 'electricity') {
      const n = Number(b.amount);
      if (!Number.isInteger(n) || n < 500 || n > 100000) throw new Error('Amount must be ₦500 to ₦100,000');
      amount = n * 100 + (await num('electricityFee')) * 100;
      detail = `${String(b.disco).slice(0, 30)} ${String(b.meter).slice(0, 10)} meter ${number}, ₦${n}`;
    } else {
      const p = await Plan.findOne({ code: String(b.item), active: true });
      if (!p || !(b.kind === 'cable' ? p.code.startsWith('CB-') : b.kind === 'result' && p.code.startsWith('C-RS-'))) throw new Error('Choose a product');
      if (b.kind === 'cable' && isAuto(p) && await isLive()) auto = p;
      amount = p.price; detail = `${p.network} ${p.name} for ${number}`;
    }
    const u = await User.findById(id);
    await checkSecret(u, await bcrypt.compare(String(b.pin), u.pin));
    if (auto) {
      if (await Tx.exists({ user: id, type: 'cable', status: 'PENDING', detail })) throw new Error('This subscription is already pending');
      const who = await verify(auto, number);
      if (who.invalid !== false) throw new Error('Smartcard number not recognised');
      detail += ' [sent to GladTidings]';
    }
    await mongoose.connection.transaction(async session => {
      const w = await User.findOneAndUpdate({ _id: id, balance: { $gte: amount }, status: { $nin: ['suspended', 'blocked', 'deleted'] } }, { $inc: { balance: -amount } }, { new: true, session });
      if (!w) throw new Error('Insufficient balance or account suspended');
      await Tx.create([{ user: id, ref: `${id}:${String(b.key)}`, type: b.kind, detail, amount, before: w.balance + amount, after: w.balance, status: 'PENDING' }], { session });
    });
    if (auto) {
      const ref = `${id}:${String(b.key)}`;
      let status = 'PENDING', providerId, note;
      try {
        const d = await subscribe(auto, number);
        providerId = d.id; note = JSON.stringify(d).slice(0, 500);
        if (String(d.Status).toLowerCase() === 'successful') status = 'SUCCESS';
      } catch (e) { note = e.message; }
      await Tx.updateOne({ ref, status: 'PENDING' }, { status, providerId, note }, { strict: false });
      return Response.json({ message: status === 'SUCCESS' ? 'Subscription successful.' : 'Your order is pending. Do not pay again.' });
    }
    return Response.json({ message: 'Order received. It is pending; see Other transactions for the result.' });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Already submitted' : e.message }, { status: 400 }); }
}

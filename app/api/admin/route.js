import { createHash, timingSafeEqual } from 'crypto';
import mongoose from 'mongoose';
import { db, User, Tx } from '@/lib/db';
const h = s => createHash('sha256').update(String(s)).digest();
export async function POST(req) {
  try {
    const b = await req.json(), k = process.env.ADMIN_KEY;
    if (!k || k.length < 24 || !timingSafeEqual(h(b.adminKey), h(k))) return Response.json({ error: 'Not allowed' }, { status: 403 });
    const amount = Math.round(Number(b.amount) * 100), reason = String(b.reason || '').trim(), reference = String(b.reference || '').trim();
    if (!(amount > 0) || !reason || !reference) throw new Error('Amount, reason and payment reference are required');
    await db();
    await mongoose.connection.transaction(async session => {
      const u = await User.findOneAndUpdate({ email: String(b.email).trim().toLowerCase() }, { $inc: { balance: amount } }, { new: true, session });
      if (!u) throw new Error('User not found');
      await Tx.create([{ user: u._id, ref: `fund:${reference}`, type: 'funding', detail: reason, amount, before: u.balance - amount, after: u.balance, status: 'SUCCESS' }], { session });
    });
    return Response.json({ message: 'Wallet credited' });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Reference already used' : e.message }, { status: 400 }); }
}

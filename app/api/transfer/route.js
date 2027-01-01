import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { db, User, Tx, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const who = String(b.to || '').trim().toLowerCase(), n = Number(b.amount);
    const me = await User.findById(id), to = who && await User.findOne({ $or: [{ email: who }, { username: who }], status: { $nin: ['blocked', 'deleted'] } });
    if (!to || to.id === me.id) throw new Error('Recipient not found');
    if (b.check) return Response.json({ name: to.name });
    if (!Number.isInteger(n) || n < 50 || n > 100000) throw new Error('Amount must be ₦50 to ₦100,000');
    await checkSecret(me, await bcrypt.compare(String(b.pin), me.pin));
    const amount = n * 100, ref = `${id}:${String(b.key)}`;
    await mongoose.connection.transaction(async session => {
      const s = await User.findOneAndUpdate({ _id: id, balance: { $gte: amount }, status: 'active' }, { $inc: { balance: -amount } }, { new: true, session });
      if (!s) throw new Error('Insufficient balance or account suspended');
      const r = await User.findByIdAndUpdate(to._id, { $inc: { balance: amount } }, { new: true, session });
      const row = { type: 'transfer', amount, status: 'SUCCESS' };
      await Tx.create([{ ...row, user: id, ref, detail: `Transfer to ${to.name}`, before: s.balance + amount, after: s.balance }], { session });
      await Tx.create([{ ...row, user: r._id, ref: `in:${ref}`, detail: `Transfer from ${me.name}`, before: r.balance - amount, after: r.balance }], { session });
    });
    return Response.json({ message: `₦${n} sent to ${to.name}` });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Already submitted' : e.message }, { status: 400 }); }
}

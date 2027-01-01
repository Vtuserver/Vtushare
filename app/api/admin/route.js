import mongoose from 'mongoose';
import { isAdmin, isOwner, adminName } from '@/lib/admin';
import { db, User, Tx } from '@/lib/db';
export async function POST(req) {
  try {
    if (!(await isAdmin())) return Response.json({ error: 'Admin login required' }, { status: 403 });
    const b = await req.json(), amount = Math.round(Number(b.amount) * 100), reason = String(b.reason || '').trim(), reference = String(b.reference || '').trim();
    if (!(amount > 0) || !reason || !reference || !['credit', 'debit'].includes(b.action)) throw new Error('Action, amount, reason and reference are required');
    await db();
    const by = await adminName(), email = String(b.email).trim().toLowerCase(), change = b.action === 'credit' ? amount : -amount;
    const target = await User.findOne({ $or: [{ email }, { username: email }] });
    if (!target) throw new Error('User not found');
    if (by === target.email && !(await isOwner())) throw new Error('You cannot adjust your own wallet');
    await mongoose.connection.transaction(async session => {
      const u = await User.findOneAndUpdate({ _id: target._id, ...(change < 0 && { balance: { $gte: amount } }) }, { $inc: { balance: change } }, { new: true, session });
      if (!u) throw new Error('User not found or balance too low');
      await Tx.create([{ user: u._id, ref: `adj:${reference}`, type: b.action === 'credit' ? 'funding' : 'debit', detail: `${reason} (by ${by})`, amount, before: u.balance - change, after: u.balance, status: 'SUCCESS' }], { session });
    });
    return Response.json({ message: `Wallet ${b.action}ed` });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Reference already used' : e.message }, { status: 400 }); }
}

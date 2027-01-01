import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { db, User, Tx, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
import { isLive } from '@/lib/keys';
import { num } from '@/lib/config';
import { glad } from '@/lib/vendor';
export const maxDuration = 60;
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const to = String(b.to), sender = String(b.sender), message = String(b.message), price = await num('smsPrice');
    if (!(price > 0) || !(await isLive())) throw new Error('SMS is not available yet');
    if (!/^0\d{10}$/.test(to) || !/^[A-Za-z0-9 ]{3,11}$/.test(sender) || !/^[\x20-\x7E\n]{1,459}$/.test(message)) throw new Error('Check the number, sender name (3-11) and message (plain text, up to 459)');
    const u = await User.findById(id);
    await checkSecret(u, await bcrypt.compare(String(b.pin), u.pin));
    const pages = message.length <= 160 ? 1 : Math.ceil(message.length / 153), amount = Math.round(price * 100) * pages, ref = `${id}:${String(b.key)}`;
    await mongoose.connection.transaction(async session => {
      const w = await User.findOneAndUpdate({ _id: id, balance: { $gte: amount }, status: { $nin: ['suspended', 'blocked', 'deleted'] } }, { $inc: { balance: -amount } }, { new: true, session });
      if (!w) throw new Error('Insufficient balance or account suspended');
      await Tx.create([{ user: id, ref, type: 'sms', detail: `SMS from ${sender} to ${to}: ${message}`, amount, before: w.balance + amount, after: w.balance, status: 'PENDING' }], { session });
    });
    let done = false;
    try { done = /succe?s+fully sent/i.test((await glad('sendsms/', { recetipient: to, message, sender, DND: false })).message); } catch (e) { console.error('sms', e.message); }
    if (done) await Tx.updateOne({ ref, status: 'PENDING' }, { status: 'SUCCESS' });
    return Response.json({ message: done ? 'Sent' : 'Pending. Do not resend.' });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Already submitted' : e.message }, { status: 400 }); }
}

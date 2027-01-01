import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { db, User, Tx, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
import { Product, TYPES } from '@/lib/pins';
import { isLive } from '@/lib/keys';
import { buyCards, NET_IDS } from '@/lib/vendor';
export const maxDuration = 60;
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const p = await Product.findOne({ _id: String(b.product), active: true }), qty = Number(b.quantity);
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > 50) throw new Error('Choose a product and a quantity from 1 to 50');
    const auto = !!p.ref && (p.type === 'datacard' || (p.type === 'recharge' && !!NET_IDS[p.network])) && await isLive();
    if (auto && ![1, 2, 5].includes(qty)) throw new Error('Quantity must be 1, 2 or 5');
    const u = await User.findById(id);
    await checkSecret(u, await bcrypt.compare(String(b.pin), u.pin));
    const amount = p.price * qty, ref = `${id}:${String(b.key)}`;
    await mongoose.connection.transaction(async session => {
      const w = await User.findOneAndUpdate({ _id: id, balance: { $gte: amount }, status: { $nin: ['suspended', 'blocked', 'deleted'] } }, { $inc: { balance: -amount } }, { new: true, session });
      if (!w) throw new Error('Insufficient balance or account suspended');
      await Tx.create([{ user: id, ref, type: 'pins', detail: `${qty} x ${TYPES[p.type]}: ${p.network} ${p.name}`, amount, before: w.balance + amount, after: w.balance, status: 'PENDING' }], { session });
      await Tx.updateOne({ ref }, { qty }, { strict: false, session });
    });
    if (auto) {
      let done = false, pins, note;
      try { const x = await buyCards(p, qty); done = x.done; pins = x.pins; note = JSON.stringify(x.d).slice(0, 1500); }
      catch (e) { note = e.message; }
      await Tx.updateOne({ ref, status: 'PENDING' }, done ? { status: 'SUCCESS', pins, note } : { note }, { strict: false });
      return Response.json({ message: done ? 'Your cards are ready below.' : 'Your order is pending. Do not order again.' });
    }
    return Response.json({ message: 'Order received. Your PINs will appear below when ready.' });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Already submitted' : e.message }, { status: 400 }); }
}

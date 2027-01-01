import mongoose from 'mongoose';
import { isAdmin } from '@/lib/admin';
import { db, User, Tx } from '@/lib/db';
import { Product, TYPES } from '@/lib/pins';
export async function POST(req) {
  try {
    if (!(await isAdmin())) return Response.json({ error: 'Admin login required' }, { status: 403 });
    const b = await req.json(); await db();
    if (b.op === 'product') {
      const price = Math.round(Number(b.price) * 100);
      if (!TYPES[b.type] || !(price > 0) || !b.network || !b.name) throw new Error('Fill in every box');
      const doc = { type: b.type, network: String(b.network).trim().toUpperCase(), name: String(b.name), ref: String(b.ref || '').trim(), price, active: b.active !== false };
      if (b.id) await Product.updateOne({ _id: String(b.id) }, doc); else await Product.create(doc);
    }
    if (b.op === 'done' || b.op === 'refund') await mongoose.connection.transaction(async session => {
      const t = await Tx.findOne({ _id: String(b.id), type: 'pins', status: 'PENDING' }).session(session).lean();
      if (!t) throw new Error('Order is no longer pending');
      const pins = String(b.pins || '').split('\n').map(x => x.trim()).filter(Boolean);
      if (b.op === 'done' && pins.length !== t.qty) throw new Error(`Enter exactly ${t.qty} PINs, one per line`);
      await Tx.updateOne({ _id: t._id }, b.op === 'done' ? { status: 'SUCCESS', pins } : { status: 'REFUNDED' }, { strict: false, session });
      if (b.op === 'refund') await User.updateOne({ _id: t.user }, { $inc: { balance: t.amount } }, { session });
    });
    return Response.json({ products: await Product.find().sort({ type: 1, network: 1 }), orders: await Tx.find({ type: 'pins', status: 'PENDING' }).sort({ createdAt: 1 }).limit(50) });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

import mongoose from 'mongoose';
import { isAdmin } from '@/lib/admin';
import { db, User, Tx, Plan } from '@/lib/db';
import { check } from '@/lib/cable';
import { num, setNum } from '@/lib/config';
export async function POST(req) {
  try {
    if (!(await isAdmin())) return Response.json({ error: 'Admin login required' }, { status: 403 });
    const b = await req.json(); await db();
    if (b.op === 'fees') for (const n of ['electricityFee','referralBonus','smsPrice']) { const v = Number(b[n]); if (!(v >= 0 && v <= 10000)) throw new Error('Enter 0 to 10000'); await setNum(n, v); }
    if (b.op === 'product') {
      const price = Math.round(Number(b.price) * 100), network = String(b.network).trim().toUpperCase(), name = String(b.name).trim();
      if (!(price > 0) || !network || !name) throw new Error('Fill in every product box');
      const code = b.code || `${['WAEC','NECO','NABTEB'].includes(network) ? 'C-RS' : 'CB'}-${Date.now()}`;
      await Plan.updateOne({ code: String(code) }, { network, name, price, active: true, manual: true }, { upsert: true, strict: false });
    }
    if (b.op === 'done' || b.op === 'refund') await mongoose.connection.transaction(async session => {
      const t = await Tx.findOne({ _id: String(b.id), status: 'PENDING', type: { $in: ['cable','result','electricity','sms'] } }).session(session);
      if (!t) throw new Error('Order is no longer pending');
      t.status = b.op === 'done' ? 'SUCCESS' : 'REFUNDED';
      if (b.note) t.detail += ` | ${String(b.note).slice(0, 200)}`;
      await t.save({ session });
      if (b.op === 'refund') await User.updateOne({ _id: t.user }, { $inc: { balance: t.amount } }, { session });
    });
    if (b.op === 'check') {
      const t = await Tx.findOne({ _id: String(b.id), status: 'PENDING', type: 'cable' }).lean();
      if (!t?.providerId) throw new Error('No GladTidings ID. Check their history by hand.');
      const s = String((await check(t.providerId)).Status).toLowerCase();
      if (s !== 'successful') throw new Error(`GladTidings says: ${s}`);
      await Tx.updateOne({ _id: t._id, status: 'PENDING' }, { status: 'SUCCESS' });
    }
    return Response.json({ orders: await Tx.find({ status: 'PENDING', type: { $in: ['cable','result','electricity','sms'] } }).sort({ createdAt: 1 }).limit(50),
      products: await Plan.find({ code: /^(CB|C-RS)-/ }).sort({ network: 1 }), electricityFee: await num('electricityFee'), referralBonus: await num('referralBonus'), smsPrice: await num('smsPrice') });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

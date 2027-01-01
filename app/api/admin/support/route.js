import mongoose from 'mongoose';
import { isAdmin, isOwner, adminName } from '@/lib/admin';
import { db, User, Tx } from '@/lib/db';
import { support, setSupport, FIELDS } from '@/lib/support';
export async function POST(req) {
  try {
    if (!(await isAdmin())) return Response.json({ error: 'Admin login required' }, { status: 403 });
    const b = await req.json(); await db();
    if (b.op === 'save') {
      if (!(await isOwner())) throw new Error('Only the owner can change numbers and rates');
      for (const f of FIELDS) {
        const v = String(b.values?.[f] ?? '').trim();
        const ok = !v || (f === 'a2c_message' ? v.length <= 500 : f === 'whatsapp' ? /^234\d{10}$/.test(v) : f === 'group' ? v.startsWith('https://chat.whatsapp.com/') : f.endsWith('_rate') ? Number(v) > 0 && Number(v) <= 100 : /^0\d{10}$/.test(v));
        if (!ok) throw new Error(`Check ${f}`);
        await setSupport(f, v);
      }
    }
    if (b.op === 'approve' || b.op === 'reject') await mongoose.connection.transaction(async session => {
      const t = await Tx.findOne({ _id: String(b.id), type: 'a2c', status: 'PENDING' }).session(session);
      if (!t) throw new Error('Request is no longer pending');
      if (b.op === 'approve') {
        const u = await User.findById(t.user).session(session);
        if (u.email === await adminName() && !(await isOwner())) throw new Error('You cannot approve your own request');
        t.before = u.balance; u.balance += t.amount; t.after = u.balance; await u.save({ session });
      }
      t.status = b.op === 'approve' ? 'SUCCESS' : 'REJECTED'; await t.save({ session });
    });
    return Response.json({ values: await support(), requests: await Tx.find({ type: 'a2c', status: 'PENDING' }).sort({ createdAt: 1 }).limit(50) });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

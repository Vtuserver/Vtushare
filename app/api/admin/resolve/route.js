import { isAdmin } from '@/lib/admin';
import mongoose from 'mongoose';
import { db, User, Tx } from '@/lib/db';
export async function POST(req) {
  try {
    const b = await req.json();
    if (!(await isAdmin())) return Response.json({ error: 'Please log in at /admin/login' }, { status: 403 });
    if (!['SUCCESS', 'REFUNDED'].includes(b.action)) throw new Error('Choose an action');
    await db();
    await mongoose.connection.transaction(async session => {
      // Only a PENDING order older than 5 minutes can change, so it cannot be refunded twice
      const t = await Tx.findOneAndUpdate({ ident: String(b.ident).trim(), status: 'PENDING', createdAt: { $lt: new Date(Date.now() - 300000) } },
        { status: b.action }, { new: true, session });
      if (!t) throw new Error('No pending order older than 5 minutes with that reference');
      if (b.action === 'REFUNDED') await User.updateOne({ _id: t.user }, { $inc: { balance: t.amount } }, { session });
    });
    return Response.json({ message: 'Order updated' });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

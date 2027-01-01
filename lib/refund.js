import mongoose from 'mongoose';
import { User, Tx } from '@/lib/db';
import { site } from '@/lib/site';
// Only a clear "failed" or a definite rejection counts. Timeouts and unclear replies stay pending.
const failed = note => /"Status"\s*:\s*"fail(ed)?"/i.test(note) ||
  (!/"id"\s*:/.test(note) && /^\{"(error|detail)"/.test(note) && /whitelisted IP|invalid token|credentials were not provided|insufficient/i.test(note));
export async function autoRefund(user) {
  if ((await site()).autorefund !== 'yes') return;
  for (const t of await Tx.find({ user, status: 'PENDING' }).limit(20).lean()) {
    if (!t.note || !failed(t.note)) continue;
    await mongoose.connection.transaction(async session => {
      const r = await Tx.updateOne({ _id: t._id, status: 'PENDING' }, { status: 'REFUNDED' }, { session });
      if (r.modifiedCount) await User.updateOne({ _id: t.user }, { $inc: { balance: t.amount } }, { session });
    }).catch(e => console.error('refund', e.message));
  }
}

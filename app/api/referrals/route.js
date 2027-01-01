import mongoose from 'mongoose';
import { db, User, Tx } from '@/lib/db';
import { userId } from '@/lib/auth';
import { num } from '@/lib/config';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const { op } = await req.json(); await db();
    const me = await User.findById(id);
    if (['suspended','blocked','deleted'].includes(me.status)) throw new Error('Account not active');
    if (op === 'convert') {
      await mongoose.connection.transaction(async session => {
        const u = await User.findOne({ _id: id }).session(session), amount = u.bonus;
        if (!(amount > 0)) throw new Error('No bonus to move');
        u.bonus = 0; u.balance += amount; await u.save({ session });
        await Tx.create([{ user: id, ref: `bonus:${new mongoose.Types.ObjectId()}`, type: 'bonus', detail: 'Bonus to wallet', amount, before: u.balance - amount, after: u.balance, status: 'SUCCESS' }], { session });
      });
    } else {
      const amount = (await num('referralBonus')) * 100;
      if (!amount) throw new Error('No referral reward is set yet');
      for (const r of await User.find({ referredBy: id }).select('_id')) {
        // One reward per friend, only after a successful data or airtime purchase
        if (!(await Tx.exists({ user: r._id, type: { $in: ['data','airtime'] }, status: 'SUCCESS' }))) continue;
        await mongoose.connection.transaction(async session => {
          await Tx.create([{ user: id, ref: `ref:${r._id}`, type: 'referral', detail: 'Referral bonus', amount, before: me.balance, after: me.balance, status: 'SUCCESS' }], { session });
          await User.updateOne({ _id: id }, { $inc: { bonus: amount } }, { session });
        }).catch(e => { if (e.code !== 11000) throw e; });
      }
    }
    return Response.json({ message: 'Done' });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

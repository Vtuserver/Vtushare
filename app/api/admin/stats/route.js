import { isAdmin } from '@/lib/admin';
import { db, User, Tx } from '@/lib/db';
export async function POST() {
  if (!(await isAdmin())) return Response.json({ error: 'Please log in at /admin/login' }, { status: 403 });
  await db();
  const day = new Date(new Date(Date.now() + 36e5).toISOString().slice(0, 10) + 'T00:00:00+01:00'); // midnight, Lagos
  const sum = async (Model, match, field) => (await Model.aggregate([{ $match: match }, { $group: { _id: null, t: { $sum: field } } }]))[0]?.t || 0;
  return Response.json({
    users: await User.countDocuments({ status: { $ne: 'deleted' } }),
    pending: await Tx.countDocuments({ status: 'PENDING' }),
    wallets: await sum(User, {}, '$balance') / 100,
    today: await sum(Tx, { createdAt: { $gte: day }, status: 'SUCCESS', type: { $in: ['data', 'airtime', 'cable', 'electricity', 'result', 'pins', 'sms'] } }, '$amount') / 100
  });
}

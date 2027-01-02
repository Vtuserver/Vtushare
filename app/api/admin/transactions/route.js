import { isAdmin } from '@/lib/admin';
import { db, Tx, User } from '@/lib/db';
export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: 'Please log in at /admin/login' }, { status: 403 });
  const q = String((await req.json()).q || '').trim().slice(0, 60); await db();
  const s = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const who = q ? await User.find({ $or: [{ email: { $regex: s, $options: 'i' } }, { username: { $regex: s, $options: 'i' } }] }).select('_id').limit(20).lean() : [];
  const found = await Tx.find(q ? { $or: [{ detail: { $regex: s, $options: 'i' } }, { user: { $in: who.map(u => u._id) } }] } : {}).sort({ createdAt: -1 }).limit(50).lean();
  const users = await User.find({ _id: { $in: found.map(t => t.user) } }).select('email').lean();
  const email = Object.fromEntries(users.map(u => [String(u._id), u.email]));
  return Response.json({ rows: found.map(t => ({ id: t._id, email: email[String(t.user)], detail: t.detail, amount: t.amount / 100, status: t.status, date: t.createdAt, note: t.note || '' })) });
}

import { createHash } from 'crypto';
import { db, User, Tx } from '@/lib/db';
export const hash = k => createHash('sha256').update(k).digest('hex');
export const API_ROLES = ['reseller', 'agent', 'admin'];
export async function apiUser(req) {
  const key = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!key.startsWith('vtu_')) return null;
  await db();
  const u = await User.findOne({ apiKeyHash: hash(key), role: { $in: API_ROLES }, status: 'active' });
  if (u && await Tx.countDocuments({ user: u._id, createdAt: { $gt: new Date(Date.now() - 60000) } }) >= 30) return null; // 30 orders a minute
  return u;
}

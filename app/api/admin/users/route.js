import { isAdmin, isOwner } from '@/lib/admin';
import { db, User } from '@/lib/db';
export async function POST(req) {
  try {
    if (!(await isAdmin())) return Response.json({ error: 'Admin login required' }, { status: 403 });
    const { id, op, q = '' } = await req.json(); await db();
    if (op) {
      const u = await User.findById(String(id)); if (!u) throw new Error('User not found');
      if ((u.role === 'admin' || op === 'admin') && !(await isOwner())) throw new Error('Only the owner can manage admins');
      if (['customer', 'reseller', 'agent', 'admin'].includes(op)) u.role = op;
      else if (['active', 'suspended', 'blocked'].includes(op)) u.status = op;
      else if (op === 'deleted') { if (u.balance) throw new Error('Deduct the balance to zero first'); u.status = op; }
      else throw new Error('Unknown action');
      await u.save();
    }
    const s = String(q).slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const users = await User.find({ $or: [{ email: { $regex: s, $options: 'i' } }, { name: { $regex: s, $options: 'i' } }, { username: { $regex: s, $options: 'i' } }] }).select('name email role status balance').sort({ createdAt: -1 }).limit(30);
    return Response.json({ users });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

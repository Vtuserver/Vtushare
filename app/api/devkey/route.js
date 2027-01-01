import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { db, User, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
import { hash, API_ROLES } from '@/lib/apikey';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const u = await User.findById(id);
    if (!API_ROLES.includes(u.role) || u.status !== 'active') throw new Error('API access is for approved resellers and agents. Contact admin.');
    await checkSecret(u, await bcrypt.compare(String(b.pin), u.pin));
    const key = 'vtu_' + randomBytes(32).toString('hex');
    await User.updateOne({ _id: id }, { apiKeyHash: hash(key) });
    return Response.json({ message: `Copy now, it is shown once: ${key}` });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

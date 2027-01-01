import bcrypt from 'bcryptjs';
import { db, User, checkSecret } from '@/lib/db';
import { signIn } from '@/lib/auth';
export async function POST(req) {
  try {
    const b = await req.json(); await db();
    const email = String(b.email).trim().toLowerCase(), password = String(b.password);
    const username = String(b.username || '').trim().toLowerCase();
    let u = await User.findOne(b.register ? { email } : { $or: [{ email }, { username: email }] });
    if (b.register) {
      if (u) throw new Error('Email already registered');
      if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || !/^\d{4}$/.test(String(b.pin)) || !String(b.name).trim())
        throw new Error('Enter name, valid email, 8+ character password and 4-digit PIN');
      const ref = /^[a-f0-9]{24}$/.test(b.ref) && await User.exists({ _id: b.ref }) ? b.ref : undefined;
      if (!/^[a-z0-9_]{3,20}$/.test(username) || await User.exists({ username })) throw new Error('Choose another username: 3-20 letters, numbers or _');
      u = await User.create({ username, referredBy: ref, name: String(b.name).trim(), email, password: await bcrypt.hash(password, 12), pin: await bcrypt.hash(String(b.pin), 12) });
    } else {
      if (!u) throw new Error('Wrong details');
      await checkSecret(u, await bcrypt.compare(password, u.password));
      if (['blocked', 'deleted'].includes(u.status)) throw new Error('This account is not active. Contact support.');
    }
    await signIn(String(u._id));
    return Response.json({ ok: true });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

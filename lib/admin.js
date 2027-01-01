import { createHash, timingSafeEqual } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { userId } from '@/lib/auth';
import { db, User } from '@/lib/db';
const h = s => createHash('sha256').update(String(s)).digest();
const secret = () => { const k = process.env.ADMIN_KEY; if (!k || k.length < 24) throw new Error('Set ADMIN_KEY (24+ characters)'); return h(k); };
export async function adminLogin(key) {
  if (!timingSafeEqual(h(key), secret())) return false;
  const t = await new SignJWT({ admin: true }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('8h').sign(secret());
  (await cookies()).set('a', t, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 28800 });
  return true;
}
export async function isOwner() {
  try { return !!(await jwtVerify((await cookies()).get('a')?.value, secret())).payload.admin; } catch { return false; }
}
async function adminUser() {
  const id = await userId(); if (!id) return null;
  await db();
  return User.findOne({ _id: id, role: 'admin', status: { $nin: ['suspended', 'blocked', 'deleted'] } });
}
export const isAdmin = async () => (await isOwner()) || !!(await adminUser());
export const adminName = async () => (await adminUser())?.email || 'owner';

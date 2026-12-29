import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const key = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error('Set AUTH_SECRET (32+ characters)');
  return new TextEncoder().encode(s);
};
export async function signIn(id) {
  const t = await new SignJWT({ id }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('2h').sign(key());
  (await cookies()).set('s', t, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 7200 });
}
export async function userId() {
  try { return (await jwtVerify((await cookies()).get('s')?.value, key())).payload.id; } catch { return null; }
}

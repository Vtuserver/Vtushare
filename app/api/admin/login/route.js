import { cookies } from 'next/headers';
import { adminLogin } from '@/lib/admin';
export async function POST(req) {
  try {
    const b = await req.json();
    if (b.logout) { (await cookies()).delete('a'); return Response.json({ message: 'Logged out' }); }
    return (await adminLogin(b.adminKey)) ? Response.json({ message: 'Logged in' }) : Response.json({ error: 'Wrong key' }, { status: 403 });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

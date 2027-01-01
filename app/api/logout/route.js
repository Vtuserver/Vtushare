import { cookies } from 'next/headers';
export async function POST(req) {
  (await cookies()).delete('s');
  (await cookies()).delete('a');
  return Response.redirect(new URL('/login', req.url), 303);
}

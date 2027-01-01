import { isOwner } from '@/lib/admin';
import { db } from '@/lib/db';
import { save, isLive, gladToken } from '@/lib/keys';
export async function POST(req) {
  try {
    if (!(await isOwner())) return Response.json({ error: 'Owner only: log in at /admin/login' }, { status: 403 });
    const b = await req.json(); await db();
    if (String(b.token || "").trim().length > 5) await save("gladToken", String(b.token).trim());
    if (['true', 'false'].includes(b.live)) await save('live', b.live);
    for (const n of ['ppKey', 'ppSecret', 'ppBusiness']) if (String(b[n] || '').trim()) await save(n, String(b[n]).trim());
    if (b.ppKey) return Response.json({ message: 'PaymentPoint keys saved' });
    return Response.json({ message: `Live mode: ${(await isLive()) ? 'ON' : 'off'}. GladTidings token: ${(await gladToken()) ? 'saved' : 'missing'}.` });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

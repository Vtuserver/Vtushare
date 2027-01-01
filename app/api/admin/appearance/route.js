import { isOwner } from '@/lib/admin';
import { db } from '@/lib/db';
import { Config } from '@/lib/keys';
export async function POST(req) {
  if (!(await isOwner())) return Response.json({ error: 'Owner only: log in at /admin/login' }, { status: 403 });
  try {
    const b = await req.json(); await db();
    const set = {};
    for (const f of ['brand', 'deep', 'accent']) if (b[f]) { if (!/^#[0-9a-f]{6}$/i.test(b[f])) throw new Error('Invalid colour'); set[f] = b[f]; }
    if (b.logo) { if (b.logo !== 'remove' && !(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(b.logo) && b.logo.length < 280000)) throw new Error('Logo must be PNG, JPG or WEBP under 200 KB'); set.logo = b.logo === 'remove' ? '' : b.logo; }
    if (['yes', 'no'].includes(b.autorefund)) set.autorefund = b.autorefund;
    for (const [n, value] of Object.entries(set)) await Config.updateOne({ name: 'site_' + n }, { value }, { upsert: true });
    return Response.json({ message: 'Saved. Refresh to see it.' });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

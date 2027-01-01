import { db } from '@/lib/db';
import { userId } from '@/lib/auth';
import { isLive } from '@/lib/keys';
import { discoId, verifyMeter } from '@/lib/utility';
export async function POST(req) {
  if (!(await userId())) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const id = await discoId(String(b.disco));
    if (!/^\d{6,20}$/.test(String(b.number))) throw new Error('bad number');
    if (!id || !(await isLive())) return Response.json({ name: 'Not checked (manual order)' });
    const d = await verifyMeter(id, b.meter === 'Postpaid' ? 'postpaid' : 'prepaid', String(b.number));
    if (d.invalid !== false || !d.name) throw new Error('not found');
    return Response.json({ name: `${d.name}, ${d.address || ''}` });
  } catch (e) { console.error('meter', e.message); return Response.json({ error: 'Could not verify this meter. Check the details.' }, { status: 400 }); }
}

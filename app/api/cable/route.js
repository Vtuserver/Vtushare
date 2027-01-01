import { db, Plan } from '@/lib/db';
import { userId } from '@/lib/auth';
import { isAuto, verify } from '@/lib/cable';
export async function POST(req) {
  if (!(await userId())) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(), number = String(b.number); await db();
    const p = await Plan.findOne({ code: String(b.item), active: true });
    if (!p || !/^\d{6,20}$/.test(number)) throw new Error('Choose a package and enter a valid number');
    if (!isAuto(p)) return Response.json({ name: 'Not checked (manual package)' });
    const d = await verify(p, number);
    if (d.invalid !== false || !d.name) throw new Error('Smartcard number not recognised');
    return Response.json({ name: d.name });
  } catch (e) { console.error('verify', e.message); return Response.json({ error: 'Could not verify this number. Check it and try again.' }, { status: 400 }); }
}

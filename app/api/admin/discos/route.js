import { isOwner } from '@/lib/admin';
import { db } from '@/lib/db';
import { Config } from '@/lib/keys';
import { DISCOS } from '@/lib/utility';
export async function POST(req) {
  if (!(await isOwner())) return Response.json({ error: 'Owner only: log in at /admin/login' }, { status: 403 });
  const b = await req.json(); await db();
  const name = DISCOS.find(d => d === b.disco), id = Number(b.id);
  if (!name || !Number.isInteger(id) || id < 0) return Response.json({ error: 'Choose a company and a whole number' }, { status: 400 });
  await Config.updateOne({ name: `disco_${name}` }, { value: String(id) }, { upsert: true });
  return Response.json({ message: id ? `${name} is automatic with ID ${id}` : `${name} is manual` });
}

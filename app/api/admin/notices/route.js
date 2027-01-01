import { isAdmin } from '@/lib/admin';
import { db } from '@/lib/db';
import { Notice } from '@/lib/notices';
export async function POST(req) {
  try {
    if (!(await isAdmin())) return Response.json({ error: 'Admin login required' }, { status: 403 });
    const b = await req.json(); await db();
    if (b.op === 'add') {
      if (!String(b.title || '').trim() || !String(b.message || '').trim()) throw new Error('Title and message are required');
      await Notice.create({ title: String(b.title), message: String(b.message), popup: !!b.popup });
    }
    if (b.op === 'toggle') await Notice.updateOne({ _id: String(b.id) }, { active: !!b.active });
    if (b.op === 'delete') await Notice.deleteOne({ _id: String(b.id) });
    return Response.json({ notices: await Notice.find().sort({ createdAt: -1 }).limit(30) });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

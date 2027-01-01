import { isAdmin } from '@/lib/admin';
import { db } from '@/lib/db';
import { Setting, settings } from '@/lib/settings';
export async function POST(req) {
  try {
    const b = await req.json();
    if (!(await isAdmin())) return Response.json({ error: 'Please log in at /admin/login' }, { status: 403 });
    await db();
    const old = await settings(), next = {};
    for (const f of ['bankName', 'accountName', 'accountNumber', 'whatsapp']) next[f] = String(b[f] || '').trim() || old[f];
    if (next.accountNumber && !/^\d{10}$/.test(next.accountNumber)) throw new Error('Account number must be 10 digits');
    if (next.whatsapp && !/^234\d{10}$/.test(next.whatsapp)) throw new Error('WhatsApp number must be 234 followed by 10 digits');
    await Setting.create(next);
    return Response.json({ message: `Saved: ${next.bankName || '-'}, ${next.accountName || '-'}, ${next.accountNumber || '-'}, WhatsApp ${next.whatsapp || '-'}` });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

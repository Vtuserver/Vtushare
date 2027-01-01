import { isAdmin } from '@/lib/admin';
import { db, Plan } from '@/lib/db';
import { planId } from '@/lib/notices';
export async function POST(req) {
  try {
    if (!(await isAdmin())) return Response.json({ error: 'Admin login required' }, { status: 403 });
    const { row } = await req.json(); await db();
    if (row) {
      const kobo = v => Math.round(Number(v || 0) * 100), price = kobo(row.price), resellerPrice = kobo(row.resellerPrice), agentPrice = kobo(row.agentPrice);
      if (!(price > 0 && resellerPrice >= 0 && agentPrice >= 0) || !String(row.name).trim()) throw new Error('Check the name and prices');
      await Plan.updateOne({ code: String(row.code) }, { name: String(row.name), price, resellerPrice, agentPrice, active: !!row.active, manual: true }, { strict: false });
      return Response.json({ message: 'Saved' });
    }
    const plans = await Plan.find({ code: /^(GT|C)-/ }).sort({ network: 1, price: 1 }).lean();
    const naira = v => v ? v / 100 : '';
    return Response.json({ rows: plans.map(p => ({ code: p.code, id: planId(p), network: p.network, name: p.name, active: p.active, price: naira(p.price), resellerPrice: naira(p.resellerPrice), agentPrice: naira(p.agentPrice) })) });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

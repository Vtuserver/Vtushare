import { gladToken } from '@/lib/keys';
import { isAdmin } from '@/lib/admin';
import { db, Plan } from '@/lib/db';
const perGB = (size, cost) => { const [, n, u] = String(size).match(/([\d.]+)\s*(MB|GB|TB)/i) || []; return cost / (n * { MB: 1 / 1024, GB: 1, TB: 1024 }[u?.toUpperCase()]); };
export const maxDuration = 60;
export async function POST(req) {
  try {
    const b = await req.json();
    if (!(await isAdmin())) return Response.json({ error: 'Please log in at /admin/login' }, { status: 403 });
    const markup = Number(b.markup);
    if (!(markup >= 1 && markup <= 200)) throw new Error('Markup must be 1 to 200 percent');
    let j; await db();
    if (b.json) j = JSON.parse(b.json);
    else {
      const r = await fetch('https://www.gladtidingsdata.com/api/user/', { headers: { Authorization: `Token ${await gladToken()}` }, cache: 'no-store' });
      if (!r.ok) throw new Error(`GladTidings refused (${r.status}). Paste the response instead.`);
      j = await r.json();
    }
    const ops = new Map(), costs = new Map(); let skipped = 0;
    const full = Array.isArray(j.data_plans);
    if (full) j.Dataplans = Object.fromEntries(j.data_plans.map(g => [g.name, { ALL: g.items.filter(p => {
      // Huge or mismatched list prices and "unavailable" labels mark switched-off plans
      const ok = Number(p.plan_amount) <= p.api_price * 1.5 && !/unavailable|not available|down/i.test(p.month_validate);
      if (!ok) skipped++; return ok;
    }).map(p => ({ ...p, plan_amount: p.api_price })) }]));
    const add = (code, network, name, price) => ops.set(code, { updateOne: { filter: { code }, update: { $set: { network, name, price }, $setOnInsert: { active: true } }, upsert: true } });
    for (const group of Object.values(j.Dataplans || {}))
      for (const p of group.ALL || []) {
        const cost = Number(p.plan_amount), rate = perGB(p.plan, cost);
        if (!(rate >= 80 && rate <= 2000 && cost < 100000)) { skipped++; continue; } // odd or very large prices
        costs.set(`GT-${p.id}`, cost * 100);
        add(`GT-${p.id}`, p.plan_network, `${p.plan} ${p.plan_type} (${p.month_validate})`, Math.ceil(cost * (1 + markup / 100) / 5) * 500);
      }
    if (!ops.size) throw new Error('No data plans found in that response');
    for (const list of Object.values(j.Cableplan || {}))
      for (const p of list) if (p.cable) add(`CB-${p.id}`, p.cable, p.package, Math.round(Number(p.plan_amount) * 100));
    await db();
    if (full) {
      await Plan.updateMany({ code: { $regex: '^GT-', $nin: [...costs.keys()] } }, { active: false });
      for (const m of await Plan.find({ manual: true }).lean()) if (m.price < costs.get(m.code)) await Plan.updateOne({ code: m.code }, { active: false });
    }
    for (const m of await Plan.find({ manual: true }).lean()) ops.delete(m.code); // keep the admin's edits
    if (ops.size) await Plan.bulkWrite([...ops.values()]);
    await Plan.updateMany({ code: { $not: /^(GT|CB|C)-/ } }, { active: false });
    return Response.json({ message: `Imported ${ops.size} plans. Skipped ${skipped}.` });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

import { createHash, timingSafeEqual } from 'crypto';
import { db, Plan } from '@/lib/db';
const h = s => createHash('sha256').update(String(s)).digest();
const perGB = (size, cost) => { const [, n, u] = String(size).match(/([\d.]+)\s*(MB|GB|TB)/i) || []; return cost / (n * { MB: 1 / 1024, GB: 1, TB: 1024 }[u?.toUpperCase()]); };
export const maxDuration = 60;
export async function POST(req) {
  try {
    const b = await req.json(), k = process.env.ADMIN_KEY;
    if (!k || k.length < 24 || !timingSafeEqual(h(b.adminKey), h(k))) return Response.json({ error: 'Not allowed' }, { status: 403 });
    const markup = Number(b.markup);
    if (!(markup >= 1 && markup <= 200)) throw new Error('Markup must be 1 to 200 percent');
    let j;
    if (b.json) j = JSON.parse(b.json);
    else {
      const r = await fetch('https://www.gladtidingsdata.com/api/user/', { headers: { Authorization: `Token ${process.env.GLADTIDINGS_TOKEN}` }, cache: 'no-store' });
      if (!r.ok) throw new Error(`GladTidings refused (${r.status}). Paste the response instead.`);
      j = await r.json();
    }
    const ops = new Map(); let skipped = 0;
    const add = (code, network, name, price) => ops.set(code, { updateOne: { filter: { code }, update: { $set: { network, name, price }, $setOnInsert: { active: true } }, upsert: true } });
    for (const group of Object.values(j.Dataplans || {}))
      for (const p of group.ALL || []) {
        const cost = Number(p.plan_amount), rate = perGB(p.plan, cost);
        if (!(rate >= 80 && rate <= 2000 && cost < 100000)) { skipped++; continue; } // odd or very large prices
        add(`GT-${p.id}`, p.plan_network, `${p.plan} ${p.plan_type} (${p.month_validate})`, Math.ceil(cost * (1 + markup / 100) / 5) * 500);
      }
    if (!ops.size) throw new Error('No data plans found in that response');
    for (const list of Object.values(j.Cableplan || {}))
      for (const p of list) if (p.cable) add(`CB-${p.id}`, p.cable, p.package, Math.round(Number(p.plan_amount) * 100));
    await db();
    for (const m of await Plan.find({ manual: true }).lean()) ops.delete(m.code); // keep the admin's edits
    if (ops.size) await Plan.bulkWrite([...ops.values()]);
    await Plan.updateMany({ code: { $not: /^(GT|CB|C)-/ } }, { active: false });
    return Response.json({ message: `Imported ${ops.size} plans. Skipped ${skipped}.` });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

import { createHash, timingSafeEqual, randomUUID } from 'crypto';
import { db, Plan } from '@/lib/db';
import { Provider, seal } from '@/lib/providers';
const h = s => createHash('sha256').update(String(s)).digest();
export async function POST(req) {
  try {
    const { adminKey, action, data = {} } = await req.json(), k = process.env.ADMIN_KEY;
    if (!k || k.length < 24 || !timingSafeEqual(h(adminKey), h(k))) return Response.json({ error: 'Not allowed' }, { status: 403 });
    await db();
    const v = f => String(data[f] ?? '').trim();
    if (action === 'plan') {
      const price = Math.round(Number(v('price')) * 100);
      if (!['MTN','AIRTEL','GLO','9MOBILE'].includes(v('network')) || !v('name') || !(price > 0)) throw new Error('Network, name and price are required');
      const code = v('code') || `C-${randomUUID()}`;
      if (!v('code') && !(v('provider') && v('planRef'))) throw new Error('A new plan needs a provider and its plan ID');
      await Plan.updateOne({ code }, { network: v('network'), name: v('name'), price, active: v('active') !== 'no', manual: true,
        provider: v('provider'), planRef: v('planRef') }, { upsert: true, strict: false });
    } else if (action === 'provider') {
      const old = await Provider.findOne({ name: v('name') }), url = new URL(v('url'));
      if (url.protocol !== 'https:' || !/[a-z]/i.test(url.hostname.split('.').pop()) || !url.hostname.includes('.') || /\.(local|internal)$/.test(url.hostname)) throw new Error('Use a public https address');
      // A changed address needs the token again, so a saved token cannot be redirected elsewhere
      if (!v('token') && old?.url !== v('url')) throw new Error('Enter the token for this address');
      JSON.parse(v('networks')); JSON.parse(v('extra'));
      const doc = Object.fromEntries(['name','url','authPrefix','networkField','phoneField','planField','refField','statusField','successValue','networks','extra'].map(f => [f, v(f)]));
      await Provider.updateOne({ name: doc.name }, { ...doc, active: v('active') !== 'no', token: v('token') ? seal(v('token')) : old.token }, { upsert: true });
    }
    const plans = await Plan.find({ code: /^(GT|C)-/ }).sort({ network: 1, price: 1 }).lean();
    return Response.json({ plans: plans.map(p => ({ ...p, price: p.price / 100, active: p.active ? 'yes' : 'no' })),
      providers: (await Provider.find().lean()).map(({ token, ...p }) => ({ ...p, active: p.active ? 'yes' : 'no' })) });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

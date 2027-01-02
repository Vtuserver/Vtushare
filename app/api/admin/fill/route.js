import { isOwner } from '@/lib/admin';
import { db, Plan } from '@/lib/db';
import { Config } from '@/lib/keys';
import { Product } from '@/lib/pins';
import { PLANS } from '@/lib/planlist';
export const maxDuration = 60;
const up = c => Math.ceil(c * 1.2 / 5 - 1e-9) * 500; // cost + 20%, rounded up to ₦5, in kobo
const STAR = '37,Nova (Dish) 1 week,700;38,Basic (Antenna) 1 week,1400;39,Smart 1 week,1700;40,Classic (Antenna) 1 week,2000;41,Super (Dish) 1 week,3300;48,Super (Antenna) 1 month,9500;49,Basic (Antenna) 1 month,4000;50,Classic (Dish) 1 month,7400;51,Basic (Dish) 1 month,5100;54,Nova (Antenna) 1 month,2100;57,Nova (Antenna) 1 week,700;58,Basic (Dish) 1 month,5100;59,Basic (Dish) 1 week,1700;60,Chinese (Dish) 1 month,21000;61,Classic (Dish) 1 week,2500;62,Super (Antenna) 1 week,3200;77,Classic (Antenna) monthly,6000;78,Super (Dish) monthly,9800;79,Global (Dish) monthly,21000;80,Global (Dish) weekly,7000';
const GOTV = '81,GOtv Easy,4000;82,GOtv Select,11000;83,GOtv Sports,21000;84,GOtv Starter,6000';
const DSTV = '88,DStv Premium Streaming,44500';
const UNSURE = '85,Starter E36,6000;86,Select E36,11000;87,Sport E36,21000;89,Stream Select,11000;90,Stream Sport,21000;91,Stream Starter,6000;92,Movie Bundle Add-on E36,3500';
const DISCOS = { Ikeja: 18, Ibadan: 19, Eko: 20, 'Port Harcourt': 21, Kaduna: 22, Kano: 23, Jos: 24, Abuja: 25, Enugu: 26, Yola: 28, Benin: 29, Aba: 30 };
const RECHARGE = { MTN: { 1: 100, 5: 200, 8: 500, 9: 1000 }, GLO: { 2: 100, 6: 200, 10: 500, 15: 1000 }, AIRTEL: { 3: 100, 7: 200, 11: 500, 14: 1000 }, '9MOBILE': { 4: 100, 12: 200 } };
const COUPONS = [['1.5GB', 285], ['1GB', 189], ['2GB', 400], ['3GB', 570], ['5GB', 975]];
const rows = s => s.split(';').map(r => r.split(','));
export async function POST() {
  if (!(await isOwner())) return Response.json({ error: 'Owner only: log in at /admin/login' }, { status: 403 });
  try {
    await db();
    const plan = (code, doc) => Plan.updateOne({ code }, { ...doc, active: true }, { upsert: true, strict: false });
    await Plan.bulkWrite(PLANS.map(([id, network, name, cost]) => ({ updateOne: { filter: { code: `GT-${id}` }, update: { $set: { network, name, price: up(cost), active: true } }, upsert: true } })));
    // Plans no longer on the price lists are switched off, so old cheap prices cannot be sold
    const ids = rows(`${STAR};${GOTV};${DSTV};${UNSURE}`).map(r => `CB-${r[0]}`);
    await Plan.updateMany({ code: { $regex: '^GT-', $nin: PLANS.map(p => `GT-${p[0]}`) } }, { active: false });
    await Plan.updateMany({ code: { $regex: '^CB-[0-9]{1,5}$', $nin: ids } }, { active: false });
    for (const [id, name, cost] of rows(UNSURE)) await Plan.updateOne({ code: `CB-${id}` }, { $setOnInsert: { network: 'UNSET', name, price: up(+cost), active: false } }, { upsert: true });
    for (const [network, list] of [['STARTIME', STAR], ['GOTV', GOTV], ['DSTV', DSTV]])
      for (const [id, name, cost] of rows(list)) await plan(`CB-${id}`, { network, name, price: up(+cost), manual: true });
    for (const [name, id] of Object.entries(DISCOS)) await Config.updateOne({ name: `disco_${name}` }, { value: String(id) }, { upsert: true });
    for (const [network, items] of Object.entries(RECHARGE))
      for (const [ref, face] of Object.entries(items)) await Product.updateOne({ type: 'recharge', network, ref }, { name: `₦${face}`, price: up(face), active: true }, { upsert: true });
    for (const [name, cost] of COUPONS) await Product.updateOne({ type: 'datapin', network: 'MTN', name }, { price: up(cost), active: true }, { upsert: true });
    return Response.json({ message: 'Filled: data plans, cable packages, electricity IDs, recharge cards and data PINs.' });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

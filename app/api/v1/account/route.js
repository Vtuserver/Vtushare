import { Tx, Plan } from '@/lib/db';
import { apiUser } from '@/lib/apikey';
import { autoRefund } from '@/lib/refund';
import { priceFor } from '@/lib/notices';
export async function GET(req) {
  const u = await apiUser(req);
  if (!u) return Response.json({ error: 'Invalid key or too many requests' }, { status: 401 });
  await autoRefund(u._id);
  const reference = new URL(req.url).searchParams.get('reference');
  if (reference) {
    const t = await Tx.findOne({ ref: `${u.id}:api-${reference}` });
    return t ? Response.json({ reference, status: t.status, amount: t.amount / 100, detail: t.detail }) : Response.json({ error: 'Not found' }, { status: 404 });
  }
  const plans = await Plan.find({ active: true, code: /^(GT|C)-/, network: { $in: ['MTN','AIRTEL','GLO','9MOBILE'] } }).lean();
  return Response.json({ balance: u.balance / 100, plans: plans.map(p => ({ plan: p.code, network: p.network, name: p.name, price: priceFor(p, u.role) / 100 })) });
}

import { redirect } from 'next/navigation';
import { db, Plan, User } from '@/lib/db';
import { userId } from '@/lib/auth';
import { priceFor } from '@/lib/notices';
import BulkForm from './BulkForm';
export default async function Bulk({ searchParams }) {
  const id = await userId(); if (!id) redirect('/login');
  const q = (await searchParams).net, nets = ['MTN','AIRTEL','GLO','9MOBILE'], net = nets.includes(q) ? q : 'MTN';
  await db();
  const role = (await User.findById(id).lean())?.role, plans = await Plan.find({ active: true, network: net, code: /^(GT|C)-/ }).sort({ price: 1 }).lean();
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Bulk data</h2>
    <p>{nets.map(n => <a key={n} href={`?net=${n}`} style={{ marginRight: 14, opacity: n === net ? 1 : .5 }}>{n}</a>)}</p>
    <BulkForm key={net} network={net} plans={plans.map(p => [p.code, `${p.name} - ₦${priceFor(p, role) / 100}`])} /></main>);
}

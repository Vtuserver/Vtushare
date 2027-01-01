import { redirect } from 'next/navigation';
import Form from '../../Form';
import DataBuy from './DataBuy';
import { db, Plan, User } from '@/lib/db';
import { userId } from '@/lib/auth';
import { priceFor } from '@/lib/notices';
const NETS = ['MTN','AIRTEL','GLO','9MOBILE'];
export default async function Buy({ searchParams }) {
  const id = await userId(); if (!id) redirect('/login');
  const q = await searchParams;
  await db();
  const user = await User.findById(id).lean(); if (!user) redirect('/login');
  if (q.type === 'airtime') return (<main><a href="/dashboard">Back to dashboard</a><h2>Buy airtime</h2>
    <Form url="/api/purchase" extra={{ type: 'airtime' }} button="Buy airtime" fields={[['network','Network','text',NETS.map(n => [n, n])], ['amount','Amount (₦)','number'], ['phone','Phone number','tel'], ['pin','Transaction PIN','password']]} /></main>);
  const found = await Plan.find({ active: true, network: { $in: NETS }, code: /^(GT|C)-/ }).sort({ price: 1 }).lean();
  const plans = found.map(p => {
    const m = p.name.match(/^(\S+)\s+(.*?)\s*\((.*)\)$/);
    return { code: p.code, network: p.network, size: m ? m[1] : p.name, type: m?.[2] || 'Other', validity: m?.[3] || '', price: priceFor(p, user.role) / 100 };
  });
  return <DataBuy plans={plans} balance={user.balance / 100} />;
}

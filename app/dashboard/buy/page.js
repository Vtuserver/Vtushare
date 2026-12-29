import { redirect } from 'next/navigation';
import Form from '../../Form';
import { db, Plan } from '@/lib/db';
import { userId } from '@/lib/auth';
export default async function Buy({ searchParams }) {
  if (!(await userId())) redirect('/login');
  const type = (await searchParams).type === 'airtime' ? 'airtime' : 'data';
  await db();
  const nets = ['MTN','AIRTEL','GLO','9MOBILE'].map(n => [n, n]);
  const item = type === 'data'
    ? ['plan', 'Plan (match your network)', 'text', (await Plan.find({ active: true }).sort({ network: 1, price: 1 })).map(p => [p.code, `${p.network} ${p.name} - ₦${p.price / 100}`])]
    : ['amount', 'Amount (₦)', 'number'];
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Buy {type}</h2>
    <Form key={type} url="/api/purchase" extra={{ type }} button={`Buy ${type}`} fields={[['network','Network','text',nets], item, ['phone','Phone number','tel'], ['pin','Transaction PIN','password']]} /></main>);
}

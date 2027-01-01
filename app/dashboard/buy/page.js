import { redirect } from 'next/navigation';
import Form from '../../Form';
import { priceFor } from '@/lib/notices';
import { db, Plan, User } from '@/lib/db';
import { userId } from '@/lib/auth';
const NETS = ['MTN','AIRTEL','GLO','9MOBILE'];
export default async function Buy({ searchParams }) {
  const id = await userId(); if (!id) redirect('/login');
  const q = await searchParams, type = q.type === 'airtime' ? 'airtime' : 'data';
  const net = NETS.includes(q.net) ? q.net : 'MTN';
  await db();
  const plans = type === 'data' ? await Plan.find({ active: true, network: net, code: /^(GT|C)-/ }).sort({ price: 1 }).lean() : [];
  const role = (await User.findById(id).lean())?.role;
  const item = type === 'data' ? ['plan', 'Plan', 'text', plans.map(p => [p.code, `${p.name} - ₦${priceFor(p, role) / 100}`])] : ['amount', 'Amount (₦)', 'number'];
  return (<main><a href="/dashboard">Back to dashboard</a> | <a href="/dashboard/cable">Cable TV packages</a><h2>Buy {type}</h2>
    <p>{NETS.map(n => <a key={n} href={`?type=${type}&net=${n}`} style={{ marginRight: 14, fontWeight: n === net ? 700 : 400 }}>{n}</a>)}</p>
    <Form key={type + net} url="/api/purchase" extra={{ type }} button={`Buy ${type}`} fields={[['network','Network','text',[[net, net]]], item, ['phone','Phone number','tel'], ['pin','Transaction PIN','password']]} /></main>);
}

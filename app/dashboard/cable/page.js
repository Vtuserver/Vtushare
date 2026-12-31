import { db, Plan } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function Cable() {
  await db();
  const plans = await Plan.find({ active: true, code: /^CB-/ }).sort({ network: 1, price: 1 });
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Cable TV packages</h2><p>Online payment is coming soon.</p>
    <div className="card">{plans.map(p => <p key={p.code}>{p.network}: {p.name} <b>₦{p.price / 100}</b></p>)}</div></main>);
}

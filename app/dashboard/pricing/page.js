import { redirect } from 'next/navigation';
import { db, Plan } from '@/lib/db';
import { userId } from '@/lib/auth';
import { planId, priceFor } from '@/lib/notices';
export default async function Pricing({ searchParams }) {
  if (!(await userId())) redirect('/login');
  const q = (await searchParams).net, nets = ['MTN','AIRTEL','GLO','9MOBILE'], net = nets.includes(q) ? q : 'MTN';
  await db();
  const plans = await Plan.find({ active: true, network: net, code: /^(GT|C)-/ }).sort({ price: 1 }).lean();
  return (<main><a href="/dashboard">Back to dashboard</a><h2>{net} price list</h2>
    <p>{nets.map(n => <a key={n} href={`?net=${n}`} style={{ marginRight: 14, opacity: n === net ? 1 : .5 }}>{n}</a>)}</p>
    <div className="card scroll"><table><thead><tr><th>ID</th><th>Network</th><th>Plan</th><th>Customer</th><th>Reseller</th><th>Agent</th></tr></thead><tbody>
      {plans.map(p => <tr key={p.code}><td>{planId(p)}</td><td>{p.network}</td><td>{p.name}</td>{['customer','reseller','agent'].map(r => <td key={r}>₦{priceFor(p, r) / 100}</td>)}</tr>)}
    </tbody></table></div></main>);
}

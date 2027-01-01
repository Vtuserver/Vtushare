import { redirect } from 'next/navigation';
import Form from '../../Form';
import Support from '../Support';
import { db } from '@/lib/db';
import { userId } from '@/lib/auth';
import { support, NETS } from '@/lib/support';
export default async function AirtimeCash() {
  if (!(await userId())) redirect('/login');
  await db();
  const s = await support(), open = NETS.filter(n => s[`${n}_number`] && Number(s[`${n}_rate`]) > 0);
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Airtime to cash</h2>
    {open.length ? <><p>Submit this form first, then send the airtime. Your wallet is credited after we confirm receipt.</p>
      <div className="card">{open.map(n => <div className="row" key={n}><span>{n}</span><b>{s[`${n}_rate`]}% of value</b></div>)}</div>
      <Form url="/api/airtime-cash" button="Submit request" fields={[['network','Network','text',open.map(n => [n, n])], ['amount','Airtime amount (₦)','number'], ['phone','Number you are sending from','tel']]} /></> : <p>Not available yet.</p>}
    <Support /></main>);
}

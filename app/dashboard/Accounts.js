import Form from '../Form';
import { paymentKeys } from '@/lib/keys';
import { Account } from '@/lib/paymentpoint';
export default async function Accounts({ user }) {
  const list = await Account.find({ user });
  if (list.length) return <>{list.map(a => <div className="card" key={a.number}><small>{a.bank}</small><div className="bal" style={{ margin: 0, userSelect: 'all' }}>{a.number}</div>{a.name}<p>Transfer any amount here. Your wallet is credited automatically, less bank charges.</p></div>)}</>;
  if (!(await paymentKeys())) return <div className="card">Automatic funding is coming soon.</div>;
  return <><p>Get your own permanent account number for instant funding.</p><Form url="/api/accounts" next="/dashboard/fund" button="Generate my account" fields={[['phone', 'Your phone number', 'tel']]} /></>;
}

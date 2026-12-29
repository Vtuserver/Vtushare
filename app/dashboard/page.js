import { redirect } from 'next/navigation';
import * as I from 'lucide-react';
import { db, User, Tx } from '@/lib/db';
import { userId } from '@/lib/auth';
const services = [['Bulk Reseller Data','Wifi'],['Data Card Printing','CreditCard'],['Airtime TopUp','Smartphone','airtime'],['Buy Data','Signal','data'],['Data PIN/Coupon','Ticket'],['Airtime to Cash','Banknote'],['Electricity Bills','Lightbulb'],['Cable Subscription','Tv'],['Bonus to Wallet','Gift'],['Transfer to User','Landmark'],['Bulk SMS','Mail'],['Result Checker','GraduationCap'],['Recharge Card Printing','Printer'],['My Referrals','Users']];
const account = [['Pricing','Banknote'],['Account','User'],['Change PIN','Settings'],['Settings','SlidersHorizontal'],['Developer API','Code'],['WhatsApp Support','MessageCircle']];
const Tiles = ({ items }) => <div className="grid">{items.map(([name, icon, type]) => {
  const Icon = I[icon], inner = <><Icon aria-hidden />{name}{!type && <small>Coming soon</small>}</>;
  return type ? <a key={name} className="tile" href={`/dashboard/buy?type=${type}`}>{inner}</a> : <div key={name} className="tile off">{inner}</div>;
})}</div>;
export default async function Dashboard() {
  const id = await userId(); if (!id) redirect('/login');
  await db();
  const u = await User.findById(id); if (!u) redirect('/login');
  const txs = await Tx.find({ user: id }).sort({ createdAt: -1 }).limit(10);
  const naira = k => '₦' + (k / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });
  return (<><header><h1>Welcome, {u.name}</h1>VTUSHARE (test mode)</header><main>
    <div className="card"><I.Wallet aria-hidden /> Wallet balance<div className="bal">{naira(u.balance)}</div></div>
    <div className="card account"><b>Fund wallet</b><p>Automated bank transfer is not connected yet. Contact support for manual funding.</p></div>
    <Tiles items={services} /><h3>Account &amp; support</h3><Tiles items={account} />
    <h3>Recent transactions</h3><div className="card">{txs.length ? txs.map(t => <p key={t.ref}>{t.detail}<br /><b>{naira(t.amount)}</b> {t.status}</p>) : 'No transactions yet.'}</div>
  </main></>);
}

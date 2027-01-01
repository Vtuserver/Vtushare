import { redirect } from 'next/navigation';
import * as I from 'lucide-react';
import { db, User, Tx } from '@/lib/db';
import { userId } from '@/lib/auth';
import Support from './Support';
import Popup from './Popup';
import { Notice } from '@/lib/notices';
import { autoRefund } from '@/lib/refund';
import Balance from './Balance';
import Accounts from './Accounts';
const main = [['Buy Data','Wifi','/dashboard/buy?type=data'],['Airtime','Smartphone','/dashboard/buy?type=airtime'],['Cable TV','Tv','/dashboard/services?kind=cable'],['Electricity','Lightbulb','/dashboard/services?kind=electricity'],['Results','GraduationCap','/dashboard/services?kind=result'],['Bonus to Wallet','Gift','/dashboard/referrals'],['Referrals','Users','/dashboard/referrals'],['Airtime to Cash','Banknote','/dashboard/airtime-cash'],['Transfer','Send','/dashboard/transfer'],['Developer API','Code','/dashboard/developer'],['Bulk Data','Layers','/dashboard/bulk'],['Data Card','CreditCard','/dashboard/pins?type=datacard'],['Data PIN','Ticket','/dashboard/pins?type=datapin'],['Recharge Print','Printer','/dashboard/pins?type=recharge'],['Bulk SMS','Mail','/dashboard/sms'],['Price List','Table','/dashboard/pricing'],['Notifications','Bell','/dashboard/notifications']];
const history = [['Data','Wifi','/dashboard/history?type=data'],['Airtime','Smartphone','/dashboard/history?type=airtime'],['Other','History','/dashboard/history?type=other']];
const soon = [];
const Tiles = ({ items }) => <div className="grid">{items.map(([name, icon, href]) => {
  const Icon = I[icon], inner = <><Icon aria-hidden />{name}{!href && <small>Soon</small>}</>;
  return href ? <a key={name} className="tile" href={href}>{inner}</a> : <div key={name} className="tile off">{inner}</div>;
})}</div>;
export default async function Dashboard() {
  const id = await userId(); if (!id) redirect('/login');
  await db();
  await autoRefund(id);
  const u = await User.findById(id); if (!u || ['blocked', 'deleted'].includes(u.status)) redirect('/login');
  const txs = await Tx.find({ user: id }).sort({ createdAt: -1 }).limit(10);
  const pop = await Notice.findOne({ active: true, popup: true }).sort({ createdAt: -1 });
  const naira = k => '₦' + (k / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });
  return (<><main>
    {pop && <Popup id={pop.id} title={pop.title} message={pop.message} />}
    <div className="top"><div className="avatar">{u.name[0].toUpperCase()}</div><div><small>Welcome back</small><b>{u.name}</b></div></div>
    {u.role === 'admin' && <p><a className="btn" href="/admin/home">Admin panel</a></p>}
    <section className="wallet">Wallet balance<Balance value={naira(u.balance)} /><a className="fund" href="/dashboard/fund">+ Fund wallet</a></section>
    <h3>Automatic funding</h3><Accounts user={id} />
    <h3>Transaction history</h3><Tiles items={history} />
    <h3 id="history">Recent transactions</h3><div className="card">{txs.length ? txs.map(t =>
      <div className="row" key={t.ref}><div>{t.detail}<small>{t.createdAt.toLocaleDateString('en-NG', { timeZone: 'Africa/Lagos' })}</small></div><b>{naira(t.amount)}<br /><span className="tag">{t.status}</span></b></div>)
      : <>No transactions yet. <a href="/dashboard/buy">Buy your first data plan</a></>}</div>
    {[['Buy and pay', ['Buy Data','Airtime','Bulk Data','Cable TV','Electricity','Results','Bulk SMS']],
      ['Money and rewards', ['Transfer','Airtime to Cash','Bonus to Wallet','Referrals']],
      ['Cards and tools', ['Data Card','Data PIN','Recharge Print','Price List','Notifications','Developer API']]].map(([g, names]) =>
      <section key={g}><h3>{g}</h3><Tiles items={names.map(n => main.find(x => x[0] === n)).filter(Boolean)} /></section>)}
    
    <Support />
    
  </main>
  <nav><a href="/dashboard"><I.Home aria-hidden />Home</a><a href="/dashboard/buy"><I.Wifi aria-hidden />Data</a><a href="/dashboard/history"><I.History aria-hidden />History</a>
    <form action="/api/logout" method="post"><button><I.LogOut aria-hidden />Logout</button></form></nav></>);
}

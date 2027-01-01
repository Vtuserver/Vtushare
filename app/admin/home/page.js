'use client';
import { useState, useEffect } from 'react';
const GROUPS = { 'Customers and money': [['users', 'Users'], ['', 'Fund or deduct'], ['settings', 'Bank details']], 'Orders': [['services', 'Service orders'], ['pins', 'Cards and PINs'], ['resolve', 'Stuck data'], ['support', 'Airtime to cash']],
  'Products': [['pricing', 'Prices'], ['plans', 'Import plans'], ['providers', 'APIs'], ['keys', 'Keys']], 'Website': [['notices', 'Notices'], ['appearance', 'Theme and logo']] };
export default function Home() {
  const [s, setS] = useState({});
  useEffect(() => { fetch('/api/admin/stats', { method: 'POST' }).then(r => r.json()).then(setS).catch(() => setS({ error: 'Could not load' })); }, []);
  const money = v => v === undefined ? '…' : '₦' + v.toLocaleString();
  return (<main><h2>Overview</h2>{s.error && <p>{s.error}</p>}
    <div className="stats">{[['Users', s.users ?? '…'], ['Pending orders', s.pending ?? '…'], ['Money in wallets', money(s.wallets)], ['Sales today', money(s.today)]].map(([l, v]) => <div className="card" key={l}>{l}<b>{v}</b></div>)}</div>
    {Object.entries(GROUPS).map(([g, items]) => <section key={g}><h3>{g}</h3><div className="grid">{items.map(([p, l]) => <a className="tile" key={l} href={p ? `/admin/${p}` : '/admin'}>{l}</a>)}</div></section>)}</main>);
}

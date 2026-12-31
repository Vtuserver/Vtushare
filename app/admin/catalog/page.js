'use client';
import { useState } from 'react';
const PLAN = { code: '', network: 'MTN', name: '', price: '', provider: '', planRef: '', active: 'yes' };
const PROVIDER = { name: '', url: '', token: '', authPrefix: 'Token', networkField: 'network', phoneField: 'mobile_number', planField: 'plan', refField: 'ident', statusField: 'Status', successValue: 'successful', networks: '{"MTN":1,"GLO":2,"AIRTEL":3,"9MOBILE":6}', extra: '{"Ported_number":true}', active: 'yes' };
export default function Catalog() {
  const [key, setKey] = useState(''), [list, setList] = useState({ plans: [], providers: [] }), [plan, setPlan] = useState(PLAN), [prov, setProv] = useState(PROVIDER), [msg, setMsg] = useState(''), [find, setFind] = useState('');
  async function call(action, data) {
    try {
      const r = await fetch('/api/admin/catalog', { method: 'POST', body: JSON.stringify({ adminKey: key, action, data }) });
      const d = await r.json(); if (d.error) return setMsg(d.error);
      setList(d); setMsg(action === 'list' ? 'Loaded' : 'Saved');
    } catch { setMsg('Request failed'); }
  }
  const form = (title, action, value, set, blank) => (<div className="card"><h3>{title}</h3>
    {Object.keys(blank).filter(f => f !== 'code').map(f => <label key={f}>{f}<input type={f === 'token' ? 'password' : 'text'} value={value[f] ?? ''} onChange={e => set({ ...value, [f]: e.target.value })} /></label>)}
    <button onClick={() => call(action, value)}>Save</button><p><a href="#" onClick={e => { e.preventDefault(); set(blank); }}>Clear to add new</a></p></div>);
  return (<main><h2>Plans and providers</h2>
    <label>Admin key<input type="password" value={key} onChange={e => setKey(e.target.value)} /></label>
    <button onClick={() => call('list')}>Load</button><p role="status">{msg}</p>
    {form(plan.code ? 'Edit plan' : 'New plan', 'plan', plan, setPlan, PLAN)}
    <input placeholder="Search plans" value={find} onChange={e => setFind(e.target.value)} />
    <div className="card">{list.plans.filter(p => `${p.network} ${p.name}`.toLowerCase().includes(find.toLowerCase())).slice(0, 30).map(p =>
      <div className="row" key={p.code} onClick={() => { setPlan({ ...PLAN, ...p }); scrollTo(0, 0); }}><span>{p.network} {p.name}</span><b>₦{p.price} {p.active === 'no' && '(off)'}</b></div>)}</div>
    {form('Provider (tap a name below to edit)', 'provider', prov, setProv, PROVIDER)}
    {list.providers.map(p => <button key={p.name} onClick={() => setProv({ ...PROVIDER, ...p, token: '' })}>{p.name}</button>)}
  </main>);
}

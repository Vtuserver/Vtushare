'use client';
import { useState } from 'react';
const NETS = { MTN: ['#ffcc00', '#1a1500'], AIRTEL: ['#e40000', '#fff'], GLO: ['#1f9d2f', '#fff'], '9MOBILE': ['#00553d', '#fff'] };
const CSS = `.buy{max-width:860px}.nets{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.nets button,.chips button{box-shadow:none;background:var(--card);color:var(--ink);border:2px solid var(--line)}.nets button{padding:14px 4px;font-size:13px}.nets button[aria-pressed=true]{background:var(--c);color:var(--t);border-color:var(--c)}
.chips{display:flex;gap:8px;overflow-x:auto;padding:12px 0}.chips button{width:auto;white-space:nowrap;padding:7px 14px;font-size:12px;border-radius:99px}.chips button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.plans{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.plans button{background:var(--card);color:var(--ink);border:2px solid var(--line);text-align:left;padding:14px;display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}
.plans button b{font-size:21px}.plans button small{color:var(--mute);font-weight:500;font-size:11px}.plans button strong{color:var(--brand);font-size:17px;margin-top:6px}
@media(prefers-color-scheme:dark){.plans button strong{color:#ff8fab}}
.plans button[aria-pressed=true]{border-color:var(--c);box-shadow:0 0 0 3px var(--c);background:var(--soft)}`;
export default function DataBuy({ plans, balance }) {
  const [net, setNet] = useState('MTN'), [type, setType] = useState('All'), [plan, setPlan] = useState(null);
  const [phone, setPhone] = useState(''), [pin, setPin] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => `${Date.now()}-${Math.random()}`);
  const mine = plans.filter(p => p.network === net), types = ['All', ...new Set(mine.map(p => p.type))], shown = mine.filter(p => type === 'All' || p.type === type);
  const naira = n => '₦' + n.toLocaleString();
  async function buy(e) {
    e.preventDefault();
    if (!/^0\d{10}$/.test(phone)) return setMsg('Enter an 11-digit phone number');
    if (!confirm(`Buy ${net} ${plan.size} for ${phone} at ${naira(plan.price)}?`)) return;
    setBusy(true); setMsg('');
    try {
      const d = await (await fetch('/api/purchase', { method: 'POST', body: JSON.stringify({ type: 'data', network: net, plan: plan.code, phone, pin, key }) })).json();
      setMsg(d.error || d.message); setPin(''); setKey(`${Date.now()}-${Math.random()}`);
    } catch { setMsg('Connection problem. Check your transactions before retrying.'); }
    setBusy(false);
  }
  return (<main className="buy" style={{ '--c': NETS[net][0], '--t': NETS[net][1] }}><style>{CSS}</style>
    <a href="/dashboard">← Dashboard</a><h2>Buy data</h2><p>Wallet balance at page load: <b>{naira(balance)}</b></p>
    <h3>1. Choose network</h3><div className="nets">{Object.entries(NETS).map(([n, [c, t]]) =>
      <button key={n} type="button" aria-pressed={n === net} style={{ '--c': c, '--t': t }} onClick={() => { setNet(n); setType('All'); setPlan(null); }}>{n}</button>)}</div>
    <h3>2. Pick a plan</h3><div className="chips">{types.map(t => <button key={t} type="button" aria-pressed={t === type} onClick={() => { setType(t); setPlan(null); }}>{t}</button>)}</div>
    <div className="plans">{shown.map(p => <button key={p.code} type="button" aria-pressed={plan?.code === p.code} onClick={() => { setPlan(p); setTimeout(() => document.getElementById('pay')?.scrollIntoView({ behavior: 'smooth' }), 50); }}>
      <b>{p.size}</b><small>{p.type}</small><small>{p.validity}</small><strong>{naira(p.price)}</strong></button>)}</div>
    {!shown.length && <p>No plans are available for {net} yet.</p>}
    {plan && <form id="pay" className="card" onSubmit={buy} style={{ marginTop: 20, borderTop: `6px solid ${NETS[net][0]}` }}>
      <h3>3. Complete purchase</h3><div className="row"><span>{net} {plan.size} {plan.validity && `(${plan.validity})`}</span><b>{naira(plan.price)}</b></div>
      <label>Phone number<input type="tel" inputMode="numeric" maxLength={11} value={phone} onChange={e => setPhone(e.target.value)} placeholder="08012345678" required /></label>
      <label>Transaction PIN<input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={e => setPin(e.target.value)} required /></label>
      <button disabled={busy}>{busy ? 'Please wait…' : `Pay ${naira(plan.price)}`}</button></form>}
    <p role="status" style={{ fontWeight: 700 }}>{msg}</p></main>);
}

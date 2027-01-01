'use client';
import { useState } from 'react';
export default function Transfer() {
  const [v, setV] = useState({ to: '', amount: '', pin: '' }), [name, setName] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => `${Date.now()}-${Math.random()}`);
  async function send(check) {
    if (!check && !confirm(`Send ₦${v.amount} to ${name}?`)) return;
    setBusy(true);
    try {
      const d = await (await fetch('/api/transfer', { method: 'POST', body: JSON.stringify({ ...v, check, key }) })).json();
      setMsg(d.error || d.message || ''); if (d.name) setName(d.name);
      if (!check) { setName(''); setV({ to: '', amount: '', pin: '' }); setKey(`${Date.now()}-${Math.random()}`); }
    } catch { setMsg('Connection problem. Check history before retrying.'); }
    setBusy(false);
  }
  const box = (f, label, type = 'text') => <label>{label}<input type={type} value={v[f]} onChange={e => { setV({ ...v, [f]: e.target.value }); if (f === 'to') setName(''); }} /></label>;
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Transfer to user</h2><div className="card">
    {box('to', 'Recipient username or email')}
    {name ? <><p>Recipient: <b>{name}</b></p>{box('amount', 'Amount (₦)', 'number')}{box('pin', 'Transaction PIN', 'password')}<button disabled={busy} onClick={() => send(false)}>Send money</button></>
      : <button disabled={busy} onClick={() => send(true)}>Find user</button>}
    <p role="status">{msg}</p></div></main>);
}

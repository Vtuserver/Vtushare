'use client';
import { useState } from 'react';
export default function ElecForm({ discos }) {
  const [v, setV] = useState({ disco: discos[0], meter: 'Prepaid', number: '', amount: '', pin: '' }), [name, setName] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => `${Date.now()}-${Math.random()}`);
  const set = (f, value) => { setV({ ...v, [f]: value }); if (f !== 'pin') setName(''); };
  async function send(url, body) {
    setBusy(true); setMsg('');
    try {
      const d = await (await fetch(url, { method: 'POST', body: JSON.stringify(body) })).json();
      setMsg(d.error || d.message || ''); if (d.name) setName(d.name);
      if (url === '/api/services') { setName(''); setV({ ...v, pin: '' }); setKey(`${Date.now()}-${Math.random()}`); }
    } catch { setMsg('Connection problem. Check your transactions before retrying.'); }
    setBusy(false);
  }
  const pick = (f, label, list) => <label>{label}<select value={v[f]} onChange={e => set(f, e.target.value)}>{list.map(x => <option key={x}>{x}</option>)}</select></label>;
  const box = (f, label, type = 'text') => <label>{label}<input type={type} value={v[f]} onChange={e => set(f, e.target.value)} /></label>;
  return (<div className="card">{pick('disco', 'Company', discos)}{pick('meter', 'Meter type', ['Prepaid', 'Postpaid'])}{box('number', 'Meter number')}{box('amount', 'Amount (₦)', 'number')}
    {name ? <><p>Customer: <b>{name}</b></p>{box('pin', 'Transaction PIN', 'password')}<button disabled={busy} onClick={() => confirm(`Pay ₦${v.amount} for ${name}?`) && send('/api/services', { ...v, kind: 'electricity', key })}>Pay now</button></>
      : <button disabled={busy} onClick={() => send('/api/meter', v)}>Verify meter</button>}
    <p role="status">{busy ? 'Please wait…' : msg}</p></div>);
}

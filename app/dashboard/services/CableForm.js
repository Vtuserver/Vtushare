'use client';
import { useState } from 'react';
export default function CableForm({ options }) {
  const [v, setV] = useState({ item: options[0]?.[0] || '', number: '', pin: '' }), [name, setName] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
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
  return (<div className="card">
    <label>Package<select value={v.item} onChange={e => set('item', e.target.value)}>{options.map(([c, t]) => <option key={c} value={c}>{t}</option>)}</select></label>
    <label>Smartcard / IUC number<input inputMode="numeric" value={v.number} onChange={e => set('number', e.target.value)} /></label>
    {name ? <><p>Customer: <b>{name}</b></p><label>Transaction PIN<input type="password" value={v.pin} onChange={e => set('pin', e.target.value)} /></label>
      <button disabled={busy} onClick={() => confirm(`Subscribe for ${name}?`) && send('/api/services', { ...v, kind: 'cable', key })}>Pay now</button></>
      : <button disabled={busy} onClick={() => send('/api/cable', v)}>Verify number</button>}
    <p role="status">{busy ? 'Please wait…' : msg}</p></div>);
}

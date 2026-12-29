'use client';
import { useState } from 'react';
export default function Form({ url, fields, extra, button, next }) {
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [key, setKey] = useState(() => Date.now() + '-' + Math.random());
  async function send(e) {
    e.preventDefault(); const body = { ...Object.fromEntries(new FormData(e.target)), ...extra, key };
    if (body.pin && body.type && !confirm(`Buy for ${body.phone}?`)) return;
    setBusy(true); setMsg('');
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (r.ok && next) return location.assign(next);
      setMsg(d.error || d.message); setKey(Date.now() + '-' + Math.random());
    } catch { setMsg('Connection problem. Check your transactions before retrying.'); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={send} className="card">
      {fields.map(([name, label, type = 'text', options]) => (
        <label key={name}>{label}
          {options ? <select name={name}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
            : <input name={name} type={type} required />}
        </label>
      ))}
      <button disabled={busy}>{busy ? 'Please wait…' : button}</button>
      <p role="status">{msg}</p>
    </form>
  );
}

'use client';
import { useState } from 'react';
export default function Plans() {
  const [msg, setMsg] = useState('');
  async function send(e) {
    e.preventDefault(); setMsg('Importing…');
    try {
      const r = await fetch('/api/admin/plans', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
      const d = await r.json(); setMsg(d.error || d.message);
    } catch { setMsg('Import failed'); }
  }
  return (<main><h2>Import GladTidings plans</h2><form onSubmit={send} className="card">
    <label>Admin key<input name="adminKey" type="password" required /></label>
    <label>Data markup (%)<input name="markup" type="number" defaultValue="20" required /></label>
    <label>Get User Details response (leave empty to fetch)<textarea name="json" rows="8" style={{ width: '100%' }} /></label>
    <button>Import</button><p role="status">{msg}</p></form></main>);
}

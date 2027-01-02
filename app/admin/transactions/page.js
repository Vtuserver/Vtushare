'use client';
import { useState, useEffect } from 'react';
export default function Transactions() {
  const [rows, setRows] = useState([]), [q, setQ] = useState(''), [msg, setMsg] = useState('Loading…');
  async function load() {
    try { const d = await (await fetch('/api/admin/transactions', { method: 'POST', body: JSON.stringify({ q }) })).json(); setRows(d.rows || []); setMsg(d.error || (d.rows?.length ? '' : 'Nothing found')); }
    catch { setMsg('Could not load'); }
  }
  useEffect(() => { load(); }, []);
  return (<main><h2>All transactions</h2><input placeholder="Search email, username or phone, then press Enter" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} />
    <p role="status">{msg}</p>
    {rows.map(t => <details className="card" key={t.id}><summary className="row"><span>{t.detail}<small>{t.email} · {new Date(t.date).toLocaleString('en-NG', { timeZone: 'Africa/Lagos' })}</small></span><b>₦{t.amount}<br /><span className="tag">{t.status}</span></b></summary>
      <h3>Full API response</h3><pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: 12 }}>{t.note || 'No response recorded'}</pre></details>)}</main>);
}

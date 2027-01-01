'use client';
import { useState, useEffect } from 'react';
export default function Users() {
  const [users, setUsers] = useState([]), [q, setQ] = useState(''), [msg, setMsg] = useState('');
  async function call(url, body) {
    try { const d = await (await fetch(url, { method: 'POST', body: JSON.stringify(body) })).json(); setMsg(d.error || d.message || ''); if (d.users) setUsers(d.users); return d; }
    catch { setMsg('Request failed. Check transactions before retrying.'); return {}; }
  }
  const load = () => call('/api/admin/users', { q });
  useEffect(() => { load(); }, []);
  async function money(u, action) {
    const amount = prompt(`Amount in naira to ${action}`), reason = amount && prompt('Reason');
    if (!reason || !confirm(`${action} ₦${amount} for ${u.email}?`)) return;
    const d = await call('/api/admin', { action, email: u.email, amount, reason, reference: `U${Date.now()}` });
    if (!d.error) { await load(); setMsg(d.message); }
  }
  return (<main><h2>Users</h2><input placeholder="Search name or email, then press Enter" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} />
    <p role="status">{msg}</p>
    {users.map(u => <div className="card" key={u._id}><b>{u.name}</b><br />{u.email}<br />₦{u.balance / 100} | {u.role || 'customer'} | {u.status || 'active'}
      <select value="" aria-label="Change user" onChange={e => { const op = e.target.value; if (confirm(`Set ${u.email} to ${op}?`)) call('/api/admin/users', { id: u._id, op, q }); }}>
        <option value="" disabled>Change level or status…</option>{['customer', 'reseller', 'agent', 'admin', 'active', 'suspended', 'blocked', 'deleted'].map(o => <option key={o}>{o}</option>)}</select>
      <div className="row"><button onClick={() => money(u, 'credit')}>Fund</button><button onClick={() => money(u, 'debit')}>Deduct</button></div></div>)}
  </main>);
}

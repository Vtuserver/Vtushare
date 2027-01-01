'use client';
import { useState, useEffect } from 'react';
import AddPlan from './add';
export default function Prices() {
  const [rows, setRows] = useState([]), [net, setNet] = useState('MTN'), [msg, setMsg] = useState('Loading…');
  const post = async body => (await fetch('/api/admin/pricing', { method: 'POST', body: JSON.stringify(body) })).json();
  useEffect(() => { post({}).then(d => { setRows(d.rows || []); setMsg(d.error || ''); }).catch(() => setMsg('Could not load')); }, []);
  const change = (code, f, v) => setRows(rows.map(r => r.code === code ? { ...r, [f]: v } : r));
  const save = row => post({ row }).then(d => setMsg(d.error || `Saved ${row.network} ${row.name}`)).catch(() => setMsg('Not saved'));
  const input = (r, f, w) => <input value={r[f]} onChange={e => change(r.code, f, e.target.value)} style={{ width: w, padding: 6, margin: 0 }} aria-label={f} />;
  return (<main><h2>Price list</h2><AddPlan /><select value={net} onChange={e => setNet(e.target.value)}>{['MTN','AIRTEL','GLO','9MOBILE'].map(n => <option key={n}>{n}</option>)}</select>
    <p role="status">{msg}</p><div className="card scroll"><table><thead><tr><th>ID</th><th>Plan</th><th>Customer ₦</th><th>Reseller ₦</th><th>Agent ₦</th><th>On</th><th></th></tr></thead><tbody>
      {rows.filter(r => r.network === net).map(r => <tr key={r.code}><td>{r.id}</td><td>{input(r, 'name', 200)}</td><td>{input(r, 'price', 80)}</td><td>{input(r, 'resellerPrice', 80)}</td><td>{input(r, 'agentPrice', 80)}</td>
        <td><input type="checkbox" checked={r.active} onChange={e => change(r.code, 'active', e.target.checked)} aria-label="on" /></td><td><button onClick={() => save(r)}>Save</button></td></tr>)}
    </tbody></table></div></main>);
}

'use client';
import { useState, useEffect } from 'react';
const EMPTY = { title: '', message: '', popup: false };
export default function Notices() {
  const [list, setList] = useState([]), [n, setN] = useState(EMPTY), [msg, setMsg] = useState('');
  async function call(body) {
    try { const d = await (await fetch('/api/admin/notices', { method: 'POST', body: JSON.stringify(body) })).json(); setMsg(d.error || ''); if (d.notices) { setList(d.notices); return true; } }
    catch { setMsg('Request failed'); }
  }
  useEffect(() => { call({}); }, []);
  return (<main><h2>Notifications</h2><div className="card">
    <label>Title<input value={n.title} onChange={e => setN({ ...n, title: e.target.value })} /></label>
    <label>Message<textarea rows="4" value={n.message} onChange={e => setN({ ...n, message: e.target.value })} /></label>
    <label><input type="checkbox" style={{ width: 'auto', marginRight: 8 }} checked={n.popup} onChange={e => setN({ ...n, popup: e.target.checked })} />Show as pop-up</label>
    <button onClick={async () => { if (await call({ op: 'add', ...n })) setN(EMPTY); }}>Publish</button><p role="status">{msg}</p></div>
    {list.map(x => <div className="card" key={x._id}><b>{x.title}</b> <span className="tag">{x.active ? 'live' : 'hidden'}{x.popup && ', pop-up'}</span><p>{x.message}</p>
      <div className="row"><button onClick={() => call({ op: 'toggle', id: x._id, active: !x.active })}>{x.active ? 'Hide' : 'Show'}</button><button onClick={() => confirm('Delete this notice?') && call({ op: 'delete', id: x._id })}>Delete</button></div></div>)}
  </main>);
}

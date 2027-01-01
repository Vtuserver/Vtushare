'use client';
import { useState, useEffect } from 'react';
const NEW = { type: 'datacard', network: '', name: '', ref: '', price: '', active: true };
export default function Pins() {
  const [d, setD] = useState({ products: [], orders: [] }), [p, setP] = useState(NEW), [pins, setPins] = useState({}), [msg, setMsg] = useState('');
  async function call(body) {
    try { const r = await (await fetch('/api/admin/pins', { method: 'POST', body: JSON.stringify(body) })).json(); setMsg(r.error || 'OK'); if (!r.error) { setD(r); return true; } }
    catch { setMsg('Request failed'); }
  }
  useEffect(() => { call({}); }, []);
  const box = (f, label) => <label>{label}<input value={p[f]} onChange={e => setP({ ...p, [f]: e.target.value })} /></label>;
  return (<main><h2>Cards and PINs</h2><p role="status">{msg}</p>
    {d.orders.map(o => <div className="card" key={o._id}><p>{o.detail}</p><textarea rows="4" placeholder="One PIN per line" value={pins[o._id] || ''} onChange={e => setPins({ ...pins, [o._id]: e.target.value })} />
      <div className="row"><button onClick={() => call({ op: 'done', id: o._id, pins: pins[o._id] })}>Send PINs</button><button onClick={() => confirm('Refund this order?') && call({ op: 'refund', id: o._id })}>Refund</button></div></div>)}
    <div className="card"><label>Type<select value={p.type} onChange={e => setP({ ...p, type: e.target.value })}><option value="datacard">Data card</option><option value="datapin">Data PIN</option><option value="recharge">Recharge card</option></select></label>
      {box('network', 'Network')}{box('name', 'Name, e.g. 1GB or ₦100')}{box('price', 'Price each (₦)')}{box('ref', 'GladTidings ID (empty = manual)')}
      <label><input type="checkbox" style={{ width: 'auto' }} checked={p.active} onChange={e => setP({ ...p, active: e.target.checked })} /> On sale</label>
      <button onClick={async () => { if (await call({ op: 'product', ...p })) setP(NEW); }}>Save product</button></div>
    <div className="card">{d.products.map(x => <div className="row" key={x._id} onClick={() => setP({ ...x, id: x._id, price: x.price / 100 })}><span>{x.type} {x.network} {x.name}{!x.active && ' (off)'}</span><b>₦{x.price / 100}</b></div>)}</div></main>);
}

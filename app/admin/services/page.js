'use client';
import { useState, useEffect } from 'react';
import Discos from './discos';
const NEW = { code: '', network: '', name: '', price: '' };
export default function Services() {
  const [d, setD] = useState({ orders: [], products: [] }), [p, setP] = useState(NEW), [msg, setMsg] = useState('');
  async function call(body) {
    try { const r = await (await fetch('/api/admin/services', { method: 'POST', body: JSON.stringify(body) })).json(); setMsg(r.error || 'OK'); if (!r.error) setD(r); }
    catch { setMsg('Request failed'); }
  }
  useEffect(() => { call({}); }, []);
  const box = (label, value, on) => <label>{label}<input value={value ?? ''} onChange={e => on(e.target.value)} /></label>;
  return (<main><h2>Services</h2><p role="status">{msg}</p><h3>Pending orders</h3>
    {d.orders.map(o => <div className="card" key={o._id}><p>{o.detail} (₦{o.amount / 100})</p><div className="row">
      {o.type === 'cable' && <button onClick={() => call({ op: 'check', id: o._id })}>Check status</button>}
      <button onClick={() => { const note = prompt('Token, PIN or note for the customer'); if (note !== null) call({ op: 'done', id: o._id, note }); }}>Done</button>
      <button onClick={() => confirm('Refund this order?') && call({ op: 'refund', id: o._id })}>Refund</button></div></div>)}
    <Discos /><h3>Fees and rewards (₦)</h3><div className="card">{box('Electricity fee', d.electricityFee, v => setD({ ...d, electricityFee: v }))}{box('SMS price per page (0 = off)', d.smsPrice, v => setD({ ...d, smsPrice: v }))}{box('Referral reward', d.referralBonus, v => setD({ ...d, referralBonus: v }))}<button onClick={() => call({ op: 'fees', ...d })}>Save</button></div>
    <h3>Cable and result products</h3><div className="card">{box('DSTV, GOTV, STARTIME, WAEC, NECO or NABTEB', p.network, v => setP({ ...p, network: v }))}{box('Name', p.name, v => setP({ ...p, name: v }))}{box('Selling price (₦)', p.price, v => setP({ ...p, price: v }))}
      <button onClick={() => call({ op: 'product', ...p }).then(() => setP(NEW))}>{p.code ? 'Save changes' : 'Add product'}</button></div>
    <div className="card">{d.products.map(x => <div className="row" key={x.code} onClick={() => { setP({ ...x, price: x.price / 100 }); }}><span>{x.network} {x.name}</span><b>₦{x.price / 100}</b></div>)}</div></main>);
}

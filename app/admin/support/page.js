'use client';
import { useState, useEffect } from 'react';
const LABELS = [['phone','Call number (080...)'], ['whatsapp','WhatsApp number (234...)'], ['group','WhatsApp group link'], ['a2c_message','Airtime to cash message. Use {amount} {phone} {number} {credit}'],
  ...['MTN','AIRTEL','GLO','9MOBILE'].flatMap(n => [[`${n}_number`, `${n} number that receives airtime`], [`${n}_rate`, `${n} rate (% paid to customer)`]])];
export default function Support() {
  const [values, setValues] = useState({}), [list, setList] = useState([]), [msg, setMsg] = useState('');
  async function call(body) {
    try { const d = await (await fetch('/api/admin/support', { method: 'POST', body: JSON.stringify(body) })).json(); setMsg(d.error || 'OK'); if (d.values) { setValues(d.values); setList(d.requests); } }
    catch { setMsg('Request failed'); }
  }
  useEffect(() => { call({}); }, []);
  return (<main><h2>Contacts and airtime to cash</h2><p role="status">{msg}</p>
    {list.map(t => <div className="card" key={t._id}><p>{t.detail}<br />Credit: ₦{t.amount / 100}</p><div className="row">
      <button onClick={() => confirm('Have you confirmed the airtime arrived?') && call({ op: 'approve', id: t._id })}>Approve</button>
      <button onClick={() => confirm('Reject this request?') && call({ op: 'reject', id: t._id })}>Reject</button></div></div>)}
    <div className="card">{LABELS.map(([f, label]) => <label key={f}>{label}<input value={values[f] || ''} onChange={e => setValues({ ...values, [f]: e.target.value })} /></label>)}
      <button onClick={() => call({ op: 'save', values })}>Save</button></div></main>);
}

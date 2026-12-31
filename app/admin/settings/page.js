'use client';
import { useState } from 'react';
const FIELDS = [['adminKey', 'Admin key', 'password'], ['bankName', 'Bank name'], ['accountName', 'Account name'], ['accountNumber', 'Account number'], ['whatsapp', 'Support WhatsApp (234...)']];
export default function Settings() {
  const [msg, setMsg] = useState('');
  async function save(e) {
    e.preventDefault(); const body = Object.fromEntries(new FormData(e.target));
    if (!confirm('Change the payment details customers see?')) return;
    try {
      const r = await fetch('/api/admin/settings', { method: 'POST', body: JSON.stringify(body) });
      const d = await r.json(); setMsg(d.error || d.message);
    } catch { setMsg('Could not save'); }
  }
  return (<main><h2>Payment and support details</h2><p>Leave a box empty to keep its current value.</p><form onSubmit={save} className="card">
    {FIELDS.map(([name, label, type = 'text']) => <label key={name}>{label}<input name={name} type={type} required={name === 'adminKey'} /></label>)}
    <button>Save</button><p role="status">{msg}</p></form></main>);
}

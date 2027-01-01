'use client';
import { useState } from 'react';
export default function AddPlan() {
  const [msg, setMsg] = useState('');
  async function add(e) {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)), glad = !v.provider.trim();
    const data = { ...v, code: glad ? `GT-${v.planRef.trim()}` : '', planRef: glad ? '' : v.planRef };
    try {
      const r = await (await fetch('/api/admin/catalog', { method: 'POST', body: JSON.stringify({ action: 'plan', data }) })).json();
      if (r.error) return setMsg(r.error); location.reload();
    } catch { setMsg('Not saved'); }
  }
  return (<details className="card"><summary>+ Add a data plan</summary><form onSubmit={add}>
    <label>Network<select name="network">{['MTN','AIRTEL','GLO','9MOBILE'].map(n => <option key={n}>{n}</option>)}</select></label>
    <label>Plan name<input name="name" required /></label><label>Selling price (₦)<input name="price" type="number" required /></label>
    <label>Provider plan ID<input name="planRef" required /></label><label>Provider name (empty for GladTidings)<input name="provider" /></label>
    <button>Add plan</button><p role="status">{msg}</p><a href="/admin/providers">Add a new API</a></form></details>);
}

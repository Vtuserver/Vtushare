'use client';
import { useState } from 'react';
export default function BulkForm({ network, plans }) {
  const [plan, setPlan] = useState(plans[0]?.[0] || ''), [numbers, setNumbers] = useState(''), [pin, setPin] = useState(''), [log, setLog] = useState([]), [busy, setBusy] = useState(false);
  async function run() {
    const list = [...new Set(numbers.split(/[\s,]+/).filter(Boolean))];
    if (!list.length || list.length > 50 || list.some(n => !/^0\d{10}$/.test(n))) return setLog(['Enter 1 to 50 valid 11-digit numbers']);
    if (!confirm(`Send this plan to ${list.length} numbers?`)) return;
    setBusy(true); setLog([]); const batch = Date.now();
    for (const phone of list) {
      try {
        const r = await fetch('/api/purchase', { method: 'POST', body: JSON.stringify({ type: 'data', network, plan, phone, pin, key: `${batch}-${phone}` }) });
        const d = await r.json();
        setLog(l => [...l, `${phone}: ${d.error || d.message}`]);
        if (!r.ok) break;
      } catch { setLog(l => [...l, `${phone}: connection lost. Stopped. Check history.`]); break; }
    }
    setBusy(false); setPin(''); setNumbers('');
  }
  return (<div className="card"><label>Plan<select value={plan} onChange={e => setPlan(e.target.value)}>{plans.map(([c, t]) => <option key={c} value={c}>{t}</option>)}</select></label>
    <label>Phone numbers, one per line<textarea rows="6" value={numbers} onChange={e => setNumbers(e.target.value)} /></label>
    <label>Transaction PIN<input type="password" value={pin} onChange={e => setPin(e.target.value)} /></label>
    <button disabled={busy} onClick={run}>{busy ? 'Sending… keep this page open' : 'Send to all'}</button>{log.map((x, i) => <div className="row" key={i}>{x}</div>)}</div>);
}

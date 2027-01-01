'use client';
import { useState } from 'react';
export default function Sms() {
  const [v, setV] = useState({ sender: '', numbers: '', message: '', pin: '' }), [log, setLog] = useState([]), [busy, setBusy] = useState(false);
  async function send() {
    const list = [...new Set(v.numbers.split(/[\s,]+/).filter(Boolean))];
    if (!list.length || list.length > 50) return setLog(['Enter 1 to 50 numbers']);
    if (!confirm(`Send to ${list.length} numbers?`)) return;
    setBusy(true); setLog([]); const batch = Date.now();
    for (const to of list) {
      try {
        const r = await fetch('/api/sms', { method: 'POST', body: JSON.stringify({ ...v, to, key: `${batch}-${to}` }) }), d = await r.json();
        setLog(l => [...l, `${to}: ${d.error || d.message}`]); if (!r.ok) break;
      } catch { setLog(l => [...l, `${to}: connection lost. Check history.`]); break; }
    }
    setBusy(false); setV({ ...v, numbers: '', pin: '' });
  }
  const set = f => e => setV({ ...v, [f]: e.target.value });
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Bulk SMS</h2><div className="card">
    <label>Sender name<input maxLength={11} value={v.sender} onChange={set('sender')} /></label>
    <label>Phone numbers, one per line<textarea rows="5" value={v.numbers} onChange={set('numbers')} /></label>
    <label>Message ({v.message.length}/459)<textarea rows="4" maxLength={459} value={v.message} onChange={set('message')} /></label>
    <label>Transaction PIN<input type="password" value={v.pin} onChange={set('pin')} /></label>
    <button disabled={busy} onClick={send}>{busy ? 'Sending…' : 'Send'}</button>{log.map((x, i) => <div className="row" key={i}>{x}</div>)}</div></main>);
}

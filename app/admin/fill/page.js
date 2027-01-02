'use client';
import { useState } from 'react';
export default function Fill() {
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function fill() {
    if (!confirm('This resets these prices to cost + 20%, replacing your edits to them. Continue?')) return;
    setBusy(true); setMsg('Filling…');
    try { const d = await (await fetch('/api/admin/fill', { method: 'POST' })).json(); setMsg(d.error || d.message); }
    catch { setMsg('Failed. Try again.'); }
    setBusy(false);
  }
  return (<main><h2>Fill GladTidings data</h2><p>Loads the IDs and prices from your price list, with 20% added.</p><button disabled={busy} onClick={fill}>Fill now</button><p role="status">{msg}</p></main>);
}

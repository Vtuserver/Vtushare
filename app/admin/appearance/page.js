'use client';
import { useState } from 'react';
export default function Appearance() {
  const [v, setV] = useState({}), [msg, setMsg] = useState('');
  function pick(e) {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 200000) return setMsg('Logo must be under 200 KB');
    const r = new FileReader(); r.onload = () => setV(x => ({ ...x, logo: r.result })); r.readAsDataURL(f);
  }
  async function save(body) {
    try { const d = await (await fetch('/api/admin/appearance', { method: 'POST', body: JSON.stringify(body) })).json(); setMsg(d.error || d.message); }
    catch { setMsg('Not saved'); }
  }
  const colour = (f, label, start) => <label>{label}<input type="color" value={v[f] || start} onChange={e => setV({ ...v, [f]: e.target.value })} style={{ height: 50 }} /></label>;
  return (<main><h2>Appearance and refunds</h2><div className="card">
    {colour('brand', 'Main colour', '#800020')}{colour('deep', 'Dark colour', '#4a0012')}{colour('accent', 'Accent colour', '#d4af37')}
    <label>Logo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} /></label>
    <label>Automatic refunds<select value={v.autorefund || ''} onChange={e => setV({ ...v, autorefund: e.target.value })}><option value="">No change</option><option value="yes">On</option><option value="no">Off</option></select></label>
    <button onClick={() => save(v)}>Save changes</button><p role="status">{msg}</p>
    <a href="#" onClick={e => { e.preventDefault(); save({ logo: 'remove', brand: '#800020', deep: '#4a0012', accent: '#d4af37' }); }}>Restore original colours and remove logo</a></div></main>);
}

'use client';
import { useState, useEffect } from 'react';
const BLANK = { name: '', url: '', token: '', authPrefix: 'Token', networkField: 'network', phoneField: 'mobile_number', planField: 'plan', refField: 'ident', statusField: 'Status', successValue: 'successful', networks: '{"MTN":1,"GLO":2,"AIRTEL":3,"9MOBILE":6}', extra: '{"Ported_number":true}', active: 'yes' };
const BASIC = [['name', 'Provider name'], ['url', 'Buy data address (https://...)'], ['token', 'API token (leave empty to keep the saved one)']];
const MORE = [['authPrefix', 'Word before the token'], ['networkField', 'Network field name'], ['phoneField', 'Phone field name'], ['planField', 'Plan field name'], ['refField', 'Reference field name'], ['statusField', 'Status field in reply'], ['successValue', 'Status value that means success'], ['networks', 'Network IDs'], ['extra', 'Extra fields']];
export default function Providers() {
  const [list, setList] = useState([]), [p, setP] = useState(BLANK), [msg, setMsg] = useState('');
  async function call(action, data) {
    try {
      const d = await (await fetch('/api/admin/catalog', { method: 'POST', body: JSON.stringify({ action, data }) })).json();
      if (d.error) return setMsg(d.error);
      setList(d.providers); setMsg(action === 'list' ? '' : 'Saved');
    } catch { setMsg('Request failed'); }
  }
  useEffect(() => { call('list'); }, []);
  const field = ([f, label]) => <label key={f}>{label}<input type={f === 'token' ? 'password' : 'text'} autoComplete="off" value={p[f] ?? ''} onChange={e => setP({ ...p, [f]: e.target.value })} /></label>;
  return (<main><h2>Data APIs</h2>
    <div className="card">{list.length ? list.map(x => <div className="row" key={x.name}><span>{x.name} {x.active === 'no' && '(off)'}</span><a href="#" onClick={e => { e.preventDefault(); setP({ ...BLANK, ...x, token: '' }); }}>Edit</a></div>) : 'No extra providers yet.'}</div>
    <div className="card"><h3>{list.some(x => x.name === p.name) ? 'Edit provider' : 'Add provider'}</h3>
      {BASIC.map(field)}
      <label>Status<select value={p.active} onChange={e => setP({ ...p, active: e.target.value })}><option value="yes">On</option><option value="no">Off</option></select></label>
      <details><summary>Advanced: match the provider&apos;s documentation</summary>{MORE.map(field)}</details>
      <button onClick={() => call('provider', p)}>Save provider</button>
      <p role="status">{msg}</p><a href="#" onClick={e => { e.preventDefault(); setP(BLANK); }}>Clear form</a></div>
    <p>Next, add this provider&apos;s plans under <a href="/admin/catalog">Plans</a>.</p></main>);
}

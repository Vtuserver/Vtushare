import { redirect, notFound } from 'next/navigation';
import { db, Tx } from '@/lib/db';
import { userId } from '@/lib/auth';
import Print from './Print';
export default async function Cards({ params }) {
  const user = await userId(); if (!user) redirect('/login');
  const { id } = await params; if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  await db();
  const o = await Tx.findOne({ _id: id, user, type: 'pins' }).lean(); if (!o) notFound();
  return (<main><style>{'@media print{.noprint{display:none}body{background:#fff;color:#000}.card{break-inside:avoid;box-shadow:none;background:#fff}}'}</style>
    <p className="noprint"><a href="/dashboard/pins">Back</a></p><h3>{o.detail}</h3>
    {o.pins?.length ? <><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{o.pins.map((p, i) => <div className="card" key={i}><b>VTUSHARE</b><br /><small>{o.detail.split(': ')[1]}</small><p style={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{p}</p></div>)}</div><Print /></>
      : <p>{o.status === 'REFUNDED' ? 'This order was refunded.' : 'Your PINs are not ready yet.'}</p>}</main>);
}

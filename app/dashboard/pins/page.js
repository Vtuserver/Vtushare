import { redirect } from 'next/navigation';
import Form from '../../Form';
import { db, Tx } from '@/lib/db';
import { userId } from '@/lib/auth';
import { Product, TYPES } from '@/lib/pins';
export default async function Pins({ searchParams }) {
  const id = await userId(); if (!id) redirect('/login');
  const q = (await searchParams).type, type = TYPES[q] ? q : 'datacard';
  await db();
  const list = await Product.find({ type, active: true }).sort({ network: 1, price: 1 }), orders = await Tx.find({ user: id, type: 'pins' }).sort({ createdAt: -1 }).limit(20);
  return (<main><a href="/dashboard">Back to dashboard</a><h2>{TYPES[type]}</h2>
    <p>{Object.entries(TYPES).map(([k, v]) => <a key={k} href={`?type=${k}`} style={{ marginRight: 14, opacity: k === type ? 1 : .5 }}>{v}</a>)}</p>
    {list.length ? <Form key={type} url="/api/pins" next={`/dashboard/pins?type=${type}`} button="Order" fields={[['product', 'Product', 'text', list.map(p => [p.id, `${p.network} ${p.name} - ₦${p.price / 100}`])], ['quantity', 'Quantity', 'number'], ['pin', 'Transaction PIN', 'password']]} /> : <p>Not available yet.</p>}
    <h3>My orders</h3><div className="card">{orders.map(o => <a className="row" key={o.id} href={`/dashboard/pins/${o.id}`}><span>{o.detail}</span><span className="tag">{o.status}</span></a>)}</div></main>);
}

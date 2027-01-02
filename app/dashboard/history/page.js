import { redirect } from 'next/navigation';
import { db, Tx } from '@/lib/db';
import { autoRefund } from '@/lib/refund';
import { customerReply } from '@/lib/reply';
import { userId } from '@/lib/auth';
const TYPES = { data: 'Data', airtime: 'Airtime', other: 'Other' };
export default async function History({ searchParams }) {
  const id = await userId(); if (!id) redirect('/login');
  const p = await searchParams, type = TYPES[p.type] ? p.type : 'data';
  const q = String(p.q || '').slice(0, 30), page = Math.max(1, Math.floor(Number(p.page)) || 1);
  const filter = { user: id, type: type === 'other' ? { $nin: ['data', 'airtime'] } : type };
  if (q) filter.detail = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') };
  await db();
  await autoRefund(id);
  const found = await Tx.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(21).lean();
  const link = n => `?type=${type}&q=${encodeURIComponent(q)}&page=${n}`;
  const naira = k => '₦' + (k / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });
  return (<main><a href="/dashboard">Back to dashboard</a><h2>{TYPES[type]} transactions</h2>
    <p>{Object.entries(TYPES).map(([k, v]) => <a key={k} href={`?type=${k}`} style={{ marginRight: 16, opacity: k === type ? 1 : .5 }}>{v}</a>)}</p>
    <form><input type="hidden" name="type" value={type} /><input name="q" defaultValue={q} placeholder="Search phone number or reference" aria-label="Search" /></form>
    <div className="card">{found.length ? found.slice(0, 20).map(t =>
      <details key={t.ref}><summary className="row"><span>{t.detail}</span><b>{naira(t.amount)}<br /><span className="tag">{t.status}</span></b></summary>
        <small>Date: {t.createdAt.toLocaleString('en-NG', { timeZone: 'Africa/Lagos' })}<br />Balance before: {naira(t.before)}<br />Balance after purchase: {naira(t.after)}<br />Receipt ID: {String(t._id)}{t.note && <><br /><b>Provider response:</b> {customerReply(t.note, t.status)}</>}</small></details>)
      : 'No transactions found.'}</div>
    {page > 1 && <a href={link(page - 1)}>Previous</a>} {found.length > 20 && <a href={link(page + 1)}>Next</a>}
  </main>);
}

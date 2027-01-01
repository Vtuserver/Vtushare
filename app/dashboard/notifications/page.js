import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { userId } from '@/lib/auth';
import { Notice } from '@/lib/notices';
export default async function Notifications() {
  if (!(await userId())) redirect('/login');
  await db();
  const list = await Notice.find({ active: true }).sort({ createdAt: -1 }).limit(30);
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Notifications</h2>
    {list.length ? list.map(x => <div className="card" key={x.id}><b>{x.title}</b><p style={{ whiteSpace: 'pre-wrap' }}>{x.message}</p><small>{x.createdAt.toLocaleDateString('en-NG', { timeZone: 'Africa/Lagos' })}</small></div>) : <p>No notifications yet.</p>}</main>);
}

import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import Form from '../../Form';
import { db, User } from '@/lib/db';
import { userId } from '@/lib/auth';
export default async function Referrals() {
  const id = await userId(); if (!id) redirect('/login');
  await db();
  const u = await User.findById(id), count = await User.countDocuments({ referredBy: id }), host = (await headers()).get('host');
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Referrals and bonus</h2>
    <div className="card">Your link<p style={{ wordBreak: 'break-all', userSelect: 'all' }}>https://{host}/login?new=1&ref={id}</p>Friends joined: <b>{count}</b><div className="bal">₦{(u.bonus || 0) / 100}</div>Bonus balance</div>
    <Form url="/api/referrals" next="/dashboard/referrals" extra={{ op: 'claim' }} button="Update earnings" fields={[]} />
    <Form url="/api/referrals" next="/dashboard/referrals" extra={{ op: 'convert' }} button="Move bonus to wallet" fields={[]} /></main>);
}

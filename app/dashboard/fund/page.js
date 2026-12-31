import { redirect } from 'next/navigation';
import { db, User } from '@/lib/db';
import { userId } from '@/lib/auth';
import { settings } from '@/lib/settings';
export default async function Fund() {
  const id = await userId(); if (!id) redirect('/login');
  await db();
  const u = await User.findById(id); if (!u) redirect('/login');
  const { bankName: BANK_NAME, accountName: BANK_ACCOUNT_NAME, accountNumber: BANK_ACCOUNT_NUMBER, whatsapp: SUPPORT_WHATSAPP } = await settings();
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Fund wallet</h2>
    <h3>Bank transfer (manual)</h3>
    {BANK_ACCOUNT_NUMBER ? <div className="wallet">{BANK_NAME}<div className="bal">{BANK_ACCOUNT_NUMBER}</div>{BANK_ACCOUNT_NAME}
      <p>After paying, send your receipt and your email ({u.email}) to support. Your wallet is credited once payment is confirmed.</p></div>
      : <div className="card">Bank details are not available yet. Please contact support.</div>}
    {SUPPORT_WHATSAPP && <p><a className="btn" href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent('I want to confirm my wallet funding: ' + u.email)}`}>Send receipt on WhatsApp</a></p>}
    <h3>Automatic options</h3><div className="card">
      <div className="row"><span>Dedicated virtual account</span><span className="tag">Coming soon</span></div>
      <div className="row"><span>Card payment</span><span className="tag">Coming soon</span></div></div>
  </main>);
}

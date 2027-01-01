import { userId } from '@/lib/auth';
import { db, User } from '@/lib/db';
import { paymentKeys } from '@/lib/keys';
import { Account, BANKS } from '@/lib/paymentpoint';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const phone = String((await req.json()).phone); await db(); await Account.init();
    const u = await User.findById(id), keys = await paymentKeys();
    if (!u || ['blocked', 'deleted', 'suspended'].includes(u.status)) throw new Error('Account not active');
    if (!keys) throw new Error('Automatic funding is not set up yet');
    if (!/^0\d{10}$/.test(phone)) throw new Error('Enter an 11-digit phone number');
    if (await Account.exists({ user: id })) return Response.json({ message: 'You already have an account' });
    const r = await fetch('https://api.paymentpoint.co/api/v1/createVirtualAccount', {
      method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(30000),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${keys.secret}`, 'api-key': keys.apiKey },
      body: JSON.stringify({ email: u.email, name: u.name, phoneNumber: phone, bankCode: BANKS, businessId: keys.businessId })
    });
    const d = await r.json().catch(() => ({}));
    const list = (d.bankAccounts || []).filter(a => a.accountNumber);
    if (!r.ok || !list.length) { console.error('PaymentPoint', r.status, d.message); throw new Error(d.message || 'Could not create your account'); }
    await Account.insertMany(list.map(a => ({ user: id, number: a.accountNumber, bankCode: a.bankCode, bank: a.bankName, name: a.accountName })));
    return Response.json({ message: 'Account created' });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

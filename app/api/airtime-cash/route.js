import { db, User, Tx } from '@/lib/db';
import { userId } from '@/lib/auth';
import { support, NETS } from '@/lib/support';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const s = await support(), net = NETS.includes(b.network) ? b.network : '', rate = Number(s[`${net}_rate`]), to = s[`${net}_number`], n = Number(b.amount), phone = String(b.phone);
    if (!to || !(rate > 0)) throw new Error('Not available for this network');
    if (!/^0\d{10}$/.test(phone) || !Number.isInteger(n) || n < 100 || n > 50000) throw new Error('Enter the sending number and ₦100 to ₦50,000');
    const u = await User.findById(id);
    if (['suspended','blocked','deleted'].includes(u.status)) throw new Error('Account not active');
    if (await Tx.countDocuments({ user: id, type: 'a2c', status: 'PENDING' }) >= 3) throw new Error('You already have 3 requests waiting');
    const amount = Math.floor(n * rate);
    await Tx.create({ user: id, ref: `${id}:${String(b.key)}`, type: 'a2c', detail: `Airtime to cash: ${net} ₦${n} from ${phone} to ${to}`, amount, before: u.balance, after: u.balance, status: 'PENDING' });
    return Response.json({ message: (s.a2c_message || 'Request saved. Now transfer ₦{amount} airtime from {phone} to {number}. You get ₦{credit} after we confirm it.').replace(/\{(amount|phone|number|credit)\}/g, (_, k) => ({ amount: n, phone, number: to, credit: amount / 100 })[k]) });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Already submitted' : e.message }, { status: 400 }); }
}

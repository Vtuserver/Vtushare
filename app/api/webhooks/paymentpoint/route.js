import { createHmac, timingSafeEqual } from 'crypto';
import mongoose from 'mongoose';
import { db, User, Tx } from '@/lib/db';
import { paymentKeys } from '@/lib/keys';
import { Account } from '@/lib/paymentpoint';
export async function POST(req) {
  const raw = await req.text(); await db();
  const keys = await paymentKeys(), sent = Buffer.from(req.headers.get('paymentpoint-signature') || '');
  const expected = Buffer.from(keys ? createHmac('sha256', keys.secret).update(raw).digest('hex') : '');
  if (!keys || sent.length !== expected.length || !timingSafeEqual(sent, expected)) return new Response('Invalid signature', { status: 401 });
  try {
    const d = JSON.parse(raw);
    if (d.notification_status !== 'payment_successful' || d.transaction_status !== 'success') return Response.json({ ignored: true });
    // Credit the amount after PaymentPoint's fee
    const amount = Math.round(Number(d.settlement_amount) * 100), paid = Math.round(Number(d.amount_paid) * 100);
    if (!d.transaction_id || !(amount > 0 && amount <= paid)) throw new Error('Bad payload');
    const a = await Account.findOne({ number: String(d.receiver?.account_number) });
    if (!a) throw new Error('Unknown account');
    await mongoose.connection.transaction(async session => {
      const u = await User.findByIdAndUpdate(a.user, { $inc: { balance: amount } }, { new: true, session });
      if (!u) throw new Error('No user');
      // The unique ref means a repeated notice cannot credit twice
      await Tx.create([{ user: u._id, ref: `pp:${d.transaction_id}`, type: 'funding', detail: `Bank transfer ₦${paid / 100} (fee ₦${(paid - amount) / 100})`, amount, before: u.balance - amount, after: u.balance, status: 'SUCCESS' }], { session });
    });
    return Response.json({ ok: true });
  } catch (e) {
    if (e.code === 11000) return Response.json({ ok: true });
    console.error('PaymentPoint webhook', e.message);
    return new Response('Not processed', { status: 400 });
  }
}

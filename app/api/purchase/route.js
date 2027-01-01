import { randomInt } from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { isLive, gladToken } from '@/lib/keys';
import { priceFor } from '@/lib/notices';
import { apiUser } from '@/lib/apikey';
import { db, User, Tx, Plan, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
import { Provider, sendCustom } from '@/lib/providers';
import { sendData, sendAirtime } from '@/lib/gladtidings';
export const maxDuration = 60;

export async function POST(req) {
  const api = await apiUser(req), id = api ? api.id : await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    if (api) {
      if (!/^[\w-]{6,40}$/.test(String(b.reference))) throw new Error('A reference of 6-40 characters is required');
      b.key = `api-${b.reference}`;
    }
    const live = await isLive();
    const phone = String(b.phone), network = String(b.network);
    let code = String(b.plan);
    if (!/^0\d{10}$/.test(phone)) throw new Error('Enter an 11-digit phone number');
    if (!['MTN','AIRTEL','GLO','9MOBILE'].includes(network)) throw new Error('Choose a network');
    const isData = b.type === 'data';
    let amount, detail, plan, provider;
    if (isData) {
      const p = await Plan.findOne({ code, network, active: true }).lean();
      if (!p || !(p.provider || code.startsWith('GT-'))) throw new Error('Plan unavailable. Check that it matches the network.');
      plan = p;
      if (p.provider) provider = await Provider.findOne({ name: p.provider, active: true });
      if (live && (p.provider ? !provider : !(await gladToken()))) throw new Error('This plan is not available right now');
      amount = p.price; detail = `${network} ${p.name} to ${phone}`;
    } else {
      if (live && !(await gladToken())) throw new Error('Airtime is not available right now');
      const n = Number(b.amount);
      if (!Number.isInteger(n) || n < 50 || n > 10000) throw new Error('Airtime must be ₦50 to ₦10,000');
      amount = n * 100; code = `AIR-${n}`; detail = `${network} airtime to ${phone}`;
    }
    const u = await User.findById(id);
    if (plan) amount = priceFor(plan, u.role);
    if (!api) await checkSecret(u, await bcrypt.compare(String(b.pin), u.pin));
    if (live && await Tx.exists({ user: id, status: 'PENDING', phone, code }))
      throw new Error('This order is already pending. Contact support before buying it again.');

    const ref = `${id}:${String(b.key)}`; // unique: a repeat submit fails before anything is sent
    const ident = `Data${Date.now()}${randomInt(1000000, 9999999)}`;
    if (live) detail += ` (${ident})`;
    await mongoose.connection.transaction(async session => {
      const w = await User.findOneAndUpdate({ _id: id, balance: { $gte: amount }, status: { $nin: ['suspended', 'blocked', 'deleted'] } }, { $inc: { balance: -amount } }, { new: true, session });
      if (!w) throw new Error('Insufficient balance or account suspended');
      await Tx.create([{ user: id, ref, type: isData ? 'data' : 'airtime', detail, amount, before: w.balance + amount, after: w.balance, status: live ? 'PENDING' : 'SANDBOX' }], { session });
      await Tx.updateOne({ ref }, { ident, phone, code }, { strict: false, session });
    });
    if (!live) return Response.json({ message: 'Test purchase recorded. Nothing was sent to the phone.' });

    const result = !isData ? await sendAirtime({ network, phone, naira: amount / 100 }) : provider ? await sendCustom(provider, plan, { network, phone, ident }) : await sendData({ network, phone, code, ident });
    await Tx.updateOne({ ref, status: 'PENDING' },
      { status: result.success ? 'SUCCESS' : 'PENDING', providerId: result.providerId, note: result.note }, { strict: false });
    return Response.json({ message: result.success ? 'Sent successfully.' : 'Your order is pending. Do not buy it again. Contact support if it does not arrive.' });
  } catch (e) {
    return Response.json({ error: e.code === 11000 ? 'Already submitted. Check your transactions.' : e.message }, { status: 400 });
  }
}

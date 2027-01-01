import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { db, User, Tx, Plan, checkSecret } from '@/lib/db';
import { userId } from '@/lib/auth';
import { num } from '@/lib/config';
import { isLive } from '@/lib/keys';
import { isAuto, verify, subscribe } from '@/lib/cable';
import { EXAMS, discoId, verifyMeter, payBill, buyPin } from '@/lib/utility';
export const maxDuration = 60;
const ok = d => String(d.Status).toLowerCase() === 'successful';
export async function POST(req) {
  const id = await userId();
  if (!id) return Response.json({ error: 'Please log in' }, { status: 401 });
  try {
    const b = await req.json(); await db();
    const number = String(b.number || '').trim(), live = await isLive();
    if (!/^\d{6,20}$/.test(number)) throw new Error('Enter a valid number');
    // send() returns { done, extra, d }; check() runs before any money moves
    let amount, detail, send, check;
    if (b.kind === 'electricity') {
      const n = Number(b.amount), type = b.meter === 'Postpaid' ? 'postpaid' : 'prepaid', disco = String(b.disco).slice(0, 30);
      if (!Number.isInteger(n) || n < 500 || n > 100000) throw new Error('Amount must be ₦500 to ₦100,000');
      amount = (n + await num('electricityFee')) * 100; detail = `${disco} ${type} meter ${number}, ₦${n}`;
      const disco_id = await discoId(disco);
      if (live && disco_id) {
        check = async () => { if ((await verifyMeter(disco_id, type, number)).invalid !== false) throw new Error('Meter not recognised'); };
        send = async () => {
          const d = await payBill({ disco_id, amount: n, meter_number: number, meter_type: type });
          return { d, done: ok(d) && (type === 'postpaid' || !!d.token), extra: d.token };
        };
      }
    } else {
      const p = await Plan.findOne({ code: String(b.item), active: true });
      if (!p || !(b.kind === 'cable' ? p.code.startsWith('CB-') : b.kind === 'result' && p.code.startsWith('C-RS-'))) throw new Error('Choose a product');
      amount = p.price; detail = `${p.network} ${p.name} for ${number}`;
      if (live && b.kind === 'cable' && isAuto(p)) {
        check = async () => { if ((await verify(p, number)).invalid !== false) throw new Error('Smartcard not recognised'); };
        send = async () => { const d = await subscribe(p, number); return { d, done: ok(d) }; };
      }
      if (live && b.kind === 'result' && EXAMS.includes(p.network))
        send = async () => { const d = await buyPin(p.network); return { d, done: ok(d) && !!d.pins?.length, extra: d.pins?.join(', ') }; };
    }
    const u = await User.findById(id);
    await checkSecret(u, await bcrypt.compare(String(b.pin), u.pin));
    if (send) {
      detail += ' [sent to GladTidings]';
      if (await Tx.exists({ user: id, status: 'PENDING', detail })) throw new Error('This order is already pending');
      if (check) await check();
    }
    const ref = `${id}:${String(b.key)}`;
    await mongoose.connection.transaction(async session => {
      const w = await User.findOneAndUpdate({ _id: id, balance: { $gte: amount }, status: { $nin: ['suspended', 'blocked', 'deleted'] } }, { $inc: { balance: -amount } }, { new: true, session });
      if (!w) throw new Error('Insufficient balance or account suspended');
      await Tx.create([{ user: id, ref, type: b.kind, detail, amount, before: w.balance + amount, after: w.balance, status: 'PENDING' }], { session });
    });
    if (!send) return Response.json({ message: 'Order received. It is pending; see Other transactions.' });
    let done = false, extra, providerId, note;
    try { const r = await send(); done = r.done; extra = r.extra; providerId = r.d.id; note = JSON.stringify(r.d).slice(0, 800); }
    catch (e) { note = e.message; }
    await Tx.updateOne({ ref, status: 'PENDING' }, { status: done ? 'SUCCESS' : 'PENDING', detail: extra ? `${detail} | ${extra}` : detail, providerId, note }, { strict: false });
    return Response.json({ message: done ? `Successful. ${extra || ''}` : 'Your order is pending. Do not pay again.' });
  } catch (e) { return Response.json({ error: e.code === 11000 ? 'Already submitted' : e.message }, { status: 400 }); }
}

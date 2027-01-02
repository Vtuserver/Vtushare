import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import mongoose, { Schema } from 'mongoose';
const S = String;
export const Provider = mongoose.models.Provider || mongoose.model('Provider', new Schema({ name: { type: S, unique: true }, url: S, token: S, authPrefix: S,
  networkField: S, phoneField: S, planField: S, refField: S, statusField: S, successValue: S, networks: S, extra: S, active: Boolean }));
const key = () => { const k = process.env.ENCRYPTION_KEY; if (!k || k.length < 32) throw new Error('Set ENCRYPTION_KEY (32+ characters)'); return createHash('sha256').update(k).digest(); };
export function seal(text) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv), data = Buffer.concat([c.update(text), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString('base64');
}
export function open(sealed) {
  const b = Buffer.from(sealed, 'base64'), d = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString();
}
// One order, no retry. Only the configured success value counts.
export async function sendCustom(p, plan, { network, phone, ident }) {
  try {
    const ref = /^\d+$/.test(plan.planRef) ? Number(plan.planRef) : plan.planRef;
    const r = await fetch(p.url, { method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(45000),
      headers: { 'Content-Type': 'application/json', Authorization: `${p.authPrefix} ${open(p.token)}`.trim() },
      body: JSON.stringify({ ...JSON.parse(p.extra), [p.networkField]: JSON.parse(p.networks)[network], [p.phoneField]: phone, [p.planField]: ref, [p.refField]: ident }) });
    const d = await r.json();
    return { success: r.ok && String(d[p.statusField]).toLowerCase() === p.successValue.toLowerCase(), providerId: d.id, note: JSON.stringify(d).slice(0, 2000) };
  } catch (e) { return { success: false, note: e.message }; }
}

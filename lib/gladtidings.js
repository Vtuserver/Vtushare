import { gladToken } from '@/lib/keys';
const NETWORKS = { MTN: 1, GLO: 2, AIRTEL: 3, '9MOBILE': 6 };

// Sends one order, never retries, and only trusts an explicit "successful"
export async function sendData({ network, phone, code, ident }) {
  try {
    const r = await fetch('https://www.gladtidingsdata.com/api/data/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Token ${await gladToken()}` },
      body: JSON.stringify({ network: NETWORKS[network], mobile_number: phone, plan: Number(code.slice(3)), Ported_number: true, ident }),
      signal: AbortSignal.timeout(45000), cache: 'no-store'
    });
    const d = await r.json();
    return { success: r.ok && String(d.Status).toLowerCase() === 'successful', providerId: d.id, note: JSON.stringify(d).slice(0, 500) };
  } catch (e) {
    return { success: false, note: e.message };
  }
}

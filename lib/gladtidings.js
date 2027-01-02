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
    return { success: r.ok && String(d.Status).toLowerCase() === 'successful', providerId: d.id, note: JSON.stringify(d).slice(0, 2000) };
  } catch (e) {
    return { success: false, note: e.message };
  }
}

// Airtime: one request, no retry, only "successful" counts. Amount is in naira.
export async function sendAirtime({ network, phone, naira }) {
  try {
    const r = await fetch('https://www.gladtidingsdata.com/api/topup/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Token ${await gladToken()}` },
      body: JSON.stringify({ network: NETWORKS[network], amount: naira, mobile_number: phone, Ported_number: true, airtime_type: 'VTU' }),
      signal: AbortSignal.timeout(45000), cache: 'no-store'
    });
    const d = await r.json();
    return { success: r.ok && String(d.Status).toLowerCase() === 'successful', providerId: d.id, note: JSON.stringify(d).slice(0, 2000) };
  } catch (e) {
    return { success: false, note: e.message };
  }
}

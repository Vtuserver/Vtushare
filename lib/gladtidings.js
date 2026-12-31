// GladTidings plan IDs for the plan codes in your database
export const PLAN_IDS = { 'MTN-1GB': 353, 'MTN-2GB': 354, 'MTN-3GB': 355, 'MTN-5GB': 356, 'MTN-10GB': 357,
  'GLO-1GB': 334, '9MOBILE-1GB': 298, 'AIRTEL-10GB': 482 };
const NETWORKS = { MTN: 1, GLO: 2, AIRTEL: 3, '9MOBILE': 6 };

// Sends one order, never retries, and only trusts an explicit "successful"
export async function sendData({ network, phone, code, ident }) {
  try {
    const r = await fetch('https://www.gladtidingsdata.com/api/data/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Token ${process.env.GLADTIDINGS_TOKEN}` },
      body: JSON.stringify({ network: NETWORKS[network], mobile_number: phone, plan: PLAN_IDS[code], Ported_number: true, ident }),
      signal: AbortSignal.timeout(45000), cache: 'no-store'
    });
    const d = await r.json();
    return { success: r.ok && String(d.Status).toLowerCase() === 'successful', providerId: d.id, note: JSON.stringify(d).slice(0, 500) };
  } catch (e) {
    return { success: false, note: e.message };
  }
}

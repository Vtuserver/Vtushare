import { gladToken } from '@/lib/keys';
export const NET_IDS = { MTN: 1, GLO: 2, AIRTEL: 3, '9MOBILE': 6 };
export async function glad(path, body) {
  const r = await fetch(`https://www.gladtidingsdata.com/api/${path}`, { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(40000),
    headers: { 'Content-Type': 'application/json', Authorization: `Token ${await gladToken()}` }, body: JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(d).slice(0, 300));
  return d;
}
// Returns printable PIN lines for a recharge card or data card
export async function buyCards(p, quantity) {
  const recharge = p.type === 'recharge';
  const d = recharge ? await glad('rechargepin/', { network: NET_IDS[p.network], network_amount: Number(p.ref), quantity, name_on_card: 'VTUSHARE' })
    : await glad('data-card/', { plan: Number(p.ref), quantity, name_on_card: 'VTUSHARE' });
  const pins = (recharge ? d.data_pin : d.datacard_pins || [])?.map(({ fields: f }) => `PIN: ${f.pin} | Serial: ${f.serial}${f.load_code ? ` | Load: ${f.load_code}` : ''}`) || [];
  return { d, pins, done: String(d.Status).toLowerCase() === 'successful' && pins.length === quantity };
}

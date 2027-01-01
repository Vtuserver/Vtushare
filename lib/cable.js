import { gladToken } from '@/lib/keys';
const IDS = { GOTV: 1, DSTV: 2, STARTIME: 3 };
// Only imported GladTidings packages are automatic
export const isAuto = p => /^CB-\d{1,5}$/.test(p.code) && !!IDS[p.network];
async function call(path, body) {
  const r = await fetch(`https://www.gladtidingsdata.com/api/${path}`, { method: body ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(40000),
    headers: { 'Content-Type': 'application/json', Authorization: `Token ${await gladToken()}` }, body: body && JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(d).slice(0, 300));
  return d;
}
export const verify = (p, number) => call(`v2/validateiuc/?cable_id=${IDS[p.network]}&smart_card_number=${encodeURIComponent(number)}`);
export const subscribe = (p, number) => call('cablesub/', { cablename: IDS[p.network], cableplan: Number(p.code.slice(3)), smart_card_number: number });
export const check = id => call(`cablesub/${Number(id)}`);

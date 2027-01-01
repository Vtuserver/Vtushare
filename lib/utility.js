import { gladToken, Config } from '@/lib/keys';
export const DISCOS = ['Abuja','Eko','Ikeja','Ibadan','Enugu','Port Harcourt','Benin','Jos','Kaduna','Kano','Yola','Aba'];
export const EXAMS = ['WAEC','NECO','NABTEB'];
export const discoId = async name => DISCOS.includes(name) ? Number((await Config.findOne({ name: `disco_${name}` }))?.value) || 0 : 0;
async function call(path, body) {
  const r = await fetch(`https://www.gladtidingsdata.com/api/${path}`, { method: body ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(40000),
    headers: { 'Content-Type': 'application/json', Authorization: `Token ${await gladToken()}` }, body: body && JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(d).slice(0, 300));
  return d;
}
export const verifyMeter = (disco_id, meter_type, meter_number) => call(`v2/validatemeter/?${new URLSearchParams({ disco_id, meter_type, meter_number })}`);
export const payBill = body => call('v2/billpayment/', body);
export const buyPin = exam_name => call('epin/', { exam_name, quantity: 1 });

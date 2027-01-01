import { Config } from '@/lib/keys';
export const NETS = ['MTN','AIRTEL','GLO','9MOBILE'];
export const FIELDS = ['phone','whatsapp','group', 'a2c_message', ...NETS.flatMap(n => [`${n}_number`, `${n}_rate`])];
export const support = async () => Object.fromEntries((await Config.find({ name: { $in: FIELDS.map(f => 's_' + f) } })).map(c => [c.name.slice(2), c.value]));
export const setSupport = (f, value) => Config.updateOne({ name: 's_' + f }, { value }, { upsert: true });

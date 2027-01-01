import mongoose, { Schema } from 'mongoose';
import { seal, open } from '@/lib/providers';
export const Config = mongoose.models.Config || mongoose.model('Config', new Schema({ name: { type: String, unique: true }, value: String }));
const get = async n => (await Config.findOne({ name: n }))?.value;
export const gladToken = async () => { const v = await get('gladToken'); return v ? open(v) : process.env.GLADTIDINGS_TOKEN; };
export const isLive = async () => ((await get('live')) ?? process.env.LIVE_DATA) === 'true';
export const save = (name, value) => Config.updateOne({ name }, { value: name === 'live' ? value : seal(value) }, { upsert: true });
export const paymentKeys = async () => {
  const [apiKey, secret, businessId] = await Promise.all(['ppKey', 'ppSecret', 'ppBusiness'].map(async n => { const v = await get(n); return v && open(v); }));
  return apiKey && secret && businessId ? { apiKey, secret, businessId } : null;
};

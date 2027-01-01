import { Config } from '@/lib/keys';
export const num = async name => Number((await Config.findOne({ name }))?.value) || 0;
export const setNum = (name, value) => Config.updateOne({ name }, { value: String(value) }, { upsert: true });

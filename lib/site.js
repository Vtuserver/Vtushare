import { db } from '@/lib/db';
import { Config } from '@/lib/keys';
export const SITE = ['brand', 'deep', 'accent', 'logo', 'autorefund'];
export async function site() {
  try {
    await db();
    return Object.fromEntries((await Config.find({ name: { $in: SITE.map(n => 'site_' + n) } })).map(c => [c.name.slice(5), c.value]));
  } catch { return {}; }
}

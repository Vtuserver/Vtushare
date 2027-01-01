import mongoose, { Schema } from 'mongoose';
const model = (n, s) => mongoose.models[n] || mongoose.model(n, new Schema(s, { timestamps: true }));
export const User = model('User', { name: String, email: { type: String, unique: true }, password: String, pin: String,
  role: { type: String, default: 'customer' }, status: { type: String, default: 'active' }, username: { type: String, unique: true, sparse: true }, apiKeyHash: String, referredBy: String, bonus: { type: Number, default: 0 }, balance: { type: Number, default: 0 }, fails: { type: Number, default: 0 }, lockedUntil: Date }); // money is in kobo
export const Tx = model('Tx', { user: Schema.Types.ObjectId, ref: { type: String, unique: true }, type: String,
  detail: String, amount: Number, before: Number, after: Number, status: String });
export const Plan = model('Plan', { code: { type: String, unique: true }, network: String, name: String, price: Number, active: { type: Boolean, default: true } });
const SEED = [['MTN','1GB',450],['MTN','2GB',900],['MTN','3GB',1300],['MTN','5GB',2000],['MTN','10GB',3600],['GLO','1GB',400],['9MOBILE','1GB',400],['AIRTEL','10GB',3500]];
let ready;
export function db() {
  ready ||= (async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all([User.init(), Tx.init(), Plan.init()]);
    if (!(await Plan.countDocuments()))
      await Plan.insertMany(SEED.map(([network, name, n]) => ({ code: `${network}-${name}`, network, name, price: n * 100 })));
  })().catch(e => { ready = null; throw e; });
  return ready;
}
// Lock for 15 minutes after 5 wrong passwords or PINs
export async function checkSecret(user, ok) {
  if (user.lockedUntil > new Date()) throw new Error('Too many attempts. Try again in 15 minutes.');
  if (ok) return User.updateOne({ _id: user._id }, { fails: 0 });
  const u = await User.findByIdAndUpdate(user._id, { $inc: { fails: 1 } }, { new: true });
  if (u.fails >= 5) await User.updateOne({ _id: u._id }, { fails: 0, lockedUntil: new Date(Date.now() + 9e5) });
  throw new Error('Wrong details');
}

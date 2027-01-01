import mongoose, { Schema } from 'mongoose';
const S = String;
const schema = new Schema({ user: Schema.Types.ObjectId, number: { type: S, unique: true }, bankCode: S, bank: S, name: S }, { timestamps: true });
schema.index({ user: 1, bankCode: 1 }, { unique: true });
export const Account = mongoose.models.Account || mongoose.model('Account', schema);
export const BANKS = ['20946', '20897']; // PalmPay, OPay

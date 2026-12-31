import mongoose, { Schema } from 'mongoose';
// Every save is a new record, so there is a history of changes. The latest one is used.
export const Setting = mongoose.models.Setting || mongoose.model('Setting', new Schema(
  { bankName: String, accountName: String, accountNumber: String, whatsapp: String }, { timestamps: true }));
export const settings = async () => (await Setting.findOne().sort({ createdAt: -1 }).lean()) || {};

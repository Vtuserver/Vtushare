import mongoose, { Schema } from 'mongoose';
export const TYPES = { datacard: 'Data card', datapin: 'Data PIN', recharge: 'Recharge card' };
export const Product = mongoose.models.Product || mongoose.model('Product', new Schema({ type: String, network: String, name: String, ref: String, price: Number, active: { type: Boolean, default: true } }));

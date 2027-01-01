import mongoose, { Schema } from 'mongoose';
export const Notice = mongoose.models.Notice || mongoose.model('Notice', new Schema({ title: String, message: String, popup: Boolean, active: { type: Boolean, default: true } }, { timestamps: true }));
export const priceFor = (plan, role) => Number(plan[`${role}Price`]) || plan.price;
export const planId = p => p.code.startsWith('GT-') ? p.code.slice(3) : p.planRef || '-';

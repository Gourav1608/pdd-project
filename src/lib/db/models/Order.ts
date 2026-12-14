import mongoose, { Document, Schema, Model } from 'mongoose';
import type { IOrder, OrderStatus, OrderSide, OrderType, MirrorMode } from '@/lib/types';

export interface IOrderDocument extends Omit<IOrder, '_id'>, Document {}

const OrderMetadataSchema = new Schema({
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  brokerResponse: { type: Schema.Types.Mixed },
  capitalRatioUsed: { type: Number, required: true },
  marginBefore: { type: Number },
  marginAfter: { type: Number },
}, { _id: false });

const OrderSchema = new Schema<IOrderDocument>({
  masterOrderId: {
    type: String,
    required: true,
    index: true,
    uppercase: true,
    trim: true,
  },
  childOrderId: {
    type: String,
    index: true,
    uppercase: true,
    trim: true,
  },
  masterAccountId: {
    type: String,
    required: true,
    index: true,
    ref: 'Account',
  },
  childAccountId: {
    type: String,
    index: true,
    ref: 'Account',
  },
  symbol: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
  },
  side: {
    type: String,
    enum: ['buy', 'sell'],
    required: true,
  },
  type: {
    type: String,
    enum: ['market', 'limit', 'stop'],
    required: true,
  },
  masterQuantity: {
    type: Number,
    required: true,
    min: 0,
  },
  childQuantity: {
    type: Number,
    required: true,
    min: 0,
  },
  masterPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  childPrice: {
    type: Number,
    min: 0,
  },
  slippagePips: {
    type: Number,
  },
  status: {
    type: String,
    enum: ['pending', 'filled', 'rejected', 'cancelled', 'skipped_margin', 'skipped_slippage'],
    required: true,
    default: 'pending',
    index: true,
  },
  mirrorMode: {
    type: String,
    enum: ['live', 'simulation'],
    required: true,
    default: 'simulation',
  },
  executedAt: {
    type: Date,
  },
  filledAt: {
    type: Date,
  },
  rejectedReason: {
    type: String,
  },
  metadata: {
    type: OrderMetadataSchema,
    required: true,
    default: () => ({}),
  },
}, {
  timestamps: true,
  collection: 'orders',
});

OrderSchema.index({ masterAccountId: 1, createdAt: -1 });
OrderSchema.index({ childAccountId: 1, createdAt: -1 });
OrderSchema.index({ symbol: 1, createdAt: -1 });
OrderSchema.index({ status: 1, mirrorMode: 1 });
OrderSchema.index({ masterOrderId: 1, childAccountId: 1 }, { unique: true, sparse: true });

OrderSchema.pre('save', function (next) {
  this.metadata.updatedAt = new Date();
  next();
});

OrderSchema.statics.findByMasterOrder = function (masterOrderId: string) {
  return this.find({ masterOrderId }).sort({ createdAt: -1 });
};

OrderSchema.statics.getAccountOrders = function (accountId: string, limit = 100) {
  return this.find({
    $or: [{ masterAccountId: accountId }, { childAccountId: accountId }],
  })
    .sort({ createdAt: -1 })
    .limit(limit);
};

OrderSchema.statics.getPendingOrders = function () {
  return this.find({ status: 'pending' }).sort({ createdAt: 1 });
};

// Convert _id to string in JSON output
OrderSchema.set('toJSON', {
  transform: (doc: any, ret: any) => {
    if (ret._id && typeof ret._id === 'object' && 'toString' in ret._id) {
      ret._id = ret._id.toString();
    }
    return ret;
  },
});

export const OrderModel: Model<IOrderDocument> =
  mongoose.models.Order || mongoose.model<IOrderDocument>('Order', OrderSchema);

export default OrderModel;
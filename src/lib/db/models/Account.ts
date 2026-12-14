import mongoose, { Document, Schema, Model } from 'mongoose';
import type { IAccount, AccountType, AccountStatus } from '@/lib/types';

export interface IAccountDocument extends Omit<IAccount, '_id'>, Document {
  toSafeObject(): Omit<IAccount, '_id' | 'apiCredentials'> & { _id: string };
}

const RiskSettingsSchema = new Schema({
  maxSlippagePips: { type: Number, required: true, default: 3, min: 0 },
  minLotSize: { type: Number, required: true, default: 0.01, min: 0.01 },
  lotStep: { type: Number, required: true, default: 0.01, min: 0.01 },
  marginBufferPercent: { type: Number, required: true, default: 10, min: 0, max: 100 },
  maxDrawdownPercent: { type: Number, min: 0, max: 100 },
  dailyLossLimit: { type: Number, min: 0 },
}, { _id: false });

const MirrorConfigSchema = new Schema({
  isEnabled: { type: Boolean, default: false },
  capitalRatio: { type: Number, default: 100, min: 0, max: 100 },
  fixedLotSize: { type: Number, min: 0.01 },
  useFixedLot: { type: Boolean, default: false },
  maxPositions: { type: Number, min: 1, default: 100 },
  allowedSymbols: [{ type: String, uppercase: true }],
  blockedSymbols: [{ type: String, uppercase: true }],
}, { _id: false });

const ApiCredentialsSchema = new Schema({
  apiKey: { type: String, required: true },
  apiSecret: { type: String, required: true },
  server: { type: String },
}, { _id: false });

const AccountMetadataSchema = new Schema({
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastSyncAt: { type: Date },
  lastError: { type: String },
  totalTrades: { type: Number, default: 0 },
  totalVolume: { type: Number, default: 0 },
  totalPnl: { type: Number, default: 0 },
}, { _id: false });

const AccountSchema = new Schema<IAccountDocument>({
  accountId: {
    type: String,
    required: true,
    unique: true,
    index: true,
    uppercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  type: {
    type: String,
    enum: ['master', 'child'],
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['active', 'disabled', 'pending', 'error'],
    default: 'pending',
    index: true,
  },
  broker: {
    type: String,
    required: true,
    trim: true,
  },
  brokerAccountId: {
    type: String,
    required: true,
    trim: true,
  },
  apiCredentials: {
    type: ApiCredentialsSchema,
    required: true,
  },
  capital: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  availableMargin: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  usedMargin: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  equity: {
    type: Number,
    required: true,
    default: 0,
  },
  balance: {
    type: Number,
    required: true,
    default: 0,
  },
  leverage: {
    type: Number,
    required: true,
    min: 1,
    max: 1000,
    default: 100,
  },
  currency: {
    type: String,
    required: true,
    uppercase: true,
    default: 'USD',
  },
  riskSettings: {
    type: RiskSettingsSchema,
    required: true,
    default: () => ({}),
  },
  mirrorConfig: {
    type: MirrorConfigSchema,
    default: () => ({}),
  },
  metadata: {
    type: AccountMetadataSchema,
    default: () => ({}),
  },
}, {
  timestamps: true,
  collection: 'accounts',
});

AccountSchema.index({ type: 1, status: 1 });
AccountSchema.index({ broker: 1, brokerAccountId: 1 }, { unique: true });

AccountSchema.pre('save', function (next) {
  this.metadata.updatedAt = new Date();
  next();
});

// Convert _id to string in JSON output
AccountSchema.set('toJSON', {
  transform: (doc: any, ret: any) => {
    if (ret._id && typeof ret._id === 'object' && 'toString' in ret._id) {
      ret._id = ret._id.toString();
    }
    return ret;
  },
});

AccountSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.apiCredentials;
  return obj;
};

export const AccountModel: Model<IAccountDocument> =
  mongoose.models.Account || mongoose.model<IAccountDocument>('Account', AccountSchema);

export default AccountModel;
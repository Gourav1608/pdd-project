import { z } from 'zod';

export const accountIdSchema = z.string().min(1).max(50).regex(/^[A-Z0-9_-]+$/);
export const accountNameSchema = z.string().min(1).max(100);
export const brokerSchema = z.string().min(1).max(50);
export const brokerAccountIdSchema = z.string().min(1).max(100);
export const apiKeySchema = z.string().min(10);
export const apiSecretSchema = z.string().min(10);
export const capitalSchema = z.number().positive().max(1_000_000_000);
export const leverageSchema = z.number().int().min(1).max(1000);
export const currencySchema = z.string().length(3).toUpperCase();

export const riskSettingsSchema = z.object({
  maxSlippagePips: z.number().min(0).max(100).default(3),
  minLotSize: z.number().min(0.01).max(10).default(0.01),
  lotStep: z.number().min(0.01).max(1).default(0.01),
  marginBufferPercent: z.number().min(0).max(100).default(10),
  maxDrawdownPercent: z.number().min(0).max(100).optional(),
  dailyLossLimit: z.number().min(0).optional(),
});

export const mirrorConfigSchema = z.object({
  isEnabled: z.boolean().default(false),
  capitalRatio: z.number().min(0).max(100).default(100),
  fixedLotSize: z.number().min(0.01).optional(),
  useFixedLot: z.boolean().default(false),
  maxPositions: z.number().int().min(1).max(1000).default(100),
  allowedSymbols: z.array(z.string().toUpperCase()).optional(),
  blockedSymbols: z.array(z.string().toUpperCase()).optional(),
});

export const apiCredentialsSchema = z.object({
  apiKey: apiKeySchema,
  apiSecret: apiSecretSchema,
  server: z.string().optional(),
});

export const createAccountSchema = z.object({
  accountId: accountIdSchema,
  name: accountNameSchema,
  type: z.enum(['master', 'child']),
  broker: brokerSchema,
  brokerAccountId: brokerAccountIdSchema,
  apiCredentials: apiCredentialsSchema,
  capital: capitalSchema,
  leverage: leverageSchema.optional(),
  currency: currencySchema.optional(),
  riskSettings: riskSettingsSchema.optional(),
  mirrorConfig: mirrorConfigSchema.optional(),
});

// Zod applies defaults inside partial objects. Omitted fields must stay untouched on updates.
export const updateAccountSchema = z.object({
  name: accountNameSchema.optional(),
  status: z.enum(['active', 'disabled', 'pending', 'error']).optional(),
  capital: capitalSchema.optional(),
  leverage: leverageSchema.optional(),
  riskSettings: riskSettingsSchema.extend({
    maxSlippagePips: riskSettingsSchema.shape.maxSlippagePips.removeDefault(),
    minLotSize: riskSettingsSchema.shape.minLotSize.removeDefault(),
    lotStep: riskSettingsSchema.shape.lotStep.removeDefault(),
    marginBufferPercent: riskSettingsSchema.shape.marginBufferPercent.removeDefault(),
  }).partial().optional(),
  mirrorConfig: mirrorConfigSchema.extend({
    isEnabled: mirrorConfigSchema.shape.isEnabled.removeDefault(),
    capitalRatio: mirrorConfigSchema.shape.capitalRatio.removeDefault(),
    useFixedLot: mirrorConfigSchema.shape.useFixedLot.removeDefault(),
    maxPositions: mirrorConfigSchema.shape.maxPositions.removeDefault(),
  }).partial().optional(),
  apiCredentials: apiCredentialsSchema.partial().optional(),
});

export const orderSchema = z.object({
  masterOrderId: z.string().min(1).max(100),
  masterAccountId: accountIdSchema,
  symbol: z.string().min(1).max(20).toUpperCase(),
  side: z.enum(['buy', 'sell']),
  type: z.enum(['market', 'limit', 'stop']),
  quantity: z.number().positive(),
  price: z.number().positive(),
  mirrorMode: z.enum(['live', 'simulation']).default('simulation'),
});

export const killSwitchTriggerSchema = z.object({
  triggeredBy: z.string().min(1).max(100),
  reason: z.enum(['manual', 'slippage_breach', 'margin_breach', 'system_error', 'max_drawdown']),
  description: z.string().min(1).max(500),
  masterAccountId: accountIdSchema,
});

export const orderSimulationSchema = z.object({
  masterOrderId: z.string().min(1).max(100),
  masterAccountId: accountIdSchema,
  symbol: z.string().min(1).max(20).toUpperCase(),
  side: z.enum(['buy', 'sell']),
  type: z.enum(['market', 'limit', 'stop']),
  quantity: z.number().positive(),
  price: z.number().positive(),
  mirrorMode: z.enum(['live', 'simulation']).default('simulation'),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const accountFiltersSchema = z.object({
  type: z.enum(['master', 'child']).optional(),
  status: z.enum(['active', 'disabled', 'pending', 'error']).optional(),
  broker: z.string().optional(),
  search: z.string().optional(),
}).merge(paginationSchema);

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
export type OrderInput = z.infer<typeof orderSchema>;
export type OrderSimulationInput = z.infer<typeof orderSimulationSchema>;
export type KillSwitchTriggerInput = z.infer<typeof killSwitchTriggerSchema>;
export type PaginationParams = z.infer<typeof paginationSchema>;
export type AccountFilters = z.infer<typeof accountFiltersSchema>;

export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

export function formatZodError(error: z.ZodError): string {
  return error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
}
import { NextRequest, NextResponse } from 'next/server';
import { accountService } from '@/lib/services/accounts';
import { z } from 'zod';
import type { ApiResponse, IAccount } from '@/lib/types';

const balanceSchema = z.object({
  balance: z.number().min(0),
  equity: z.number(),
  availableMargin: z.number().min(0),
  usedMargin: z.number().min(0),
});

interface RouteParams {
  params: Promise<{ accountId: string }>;
}

export async function POST(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<IAccount>>> {
  try {
    const { accountId } = await params;
    const body = await request.json();
    const validation = balanceSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: validation.error.errors.map(e => e.message).join(', ') },
      }, { status: 400 });
    }

    const result = await accountService.updateBalance(
      accountId,
      validation.data.balance,
      validation.data.equity,
      validation.data.availableMargin,
      validation.data.usedMargin
    );
    const status = result.success ? 200 : 400;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error(`[API] POST /api/accounts/${(await params).accountId}/balance error:`, error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update balance' },
    }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { accountService } from '@/lib/services/accounts';
import { updateAccountSchema } from '@/lib/utils/validation';
import { formatZodError } from '@/lib/utils/validation';
import type { ApiResponse, IAccount } from '@/lib/types';

interface RouteParams {
  params: Promise<{ accountId: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<IAccount | null>>> {
  try {
    const { accountId } = await params;
    const result = await accountService.getAccount(accountId);
    const status = result.success ? 200 : 404;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error(`[API] GET /api/accounts/${(await params).accountId} error:`, error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch account' },
    }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<IAccount>>> {
  try {
    const { accountId } = await params;
    const body = await request.json();
    const validation = updateAccountSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: formatZodError(validation.error) },
      }, { status: 400 });
    }

    const result = await accountService.updateAccount(accountId, validation.data);
    const status = result.success ? 200 : 400;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error(`[API] PATCH /api/accounts/${(await params).accountId} error:`, error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update account' },
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<boolean>>> {
  try {
    const { accountId } = await params;
    const result = await accountService.deleteAccount(accountId);
    const status = result.success ? 200 : 400;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error(`[API] DELETE /api/accounts/${(await params).accountId} error:`, error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete account' },
    }, { status: 500 });
  }
}
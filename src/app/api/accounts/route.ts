import { NextRequest, NextResponse } from 'next/server';
import { accountService } from '@/lib/services/accounts';
import { createAccountSchema, updateAccountSchema, accountFiltersSchema } from '@/lib/utils/validation';
import { formatZodError } from '@/lib/utils/validation';
import type { ApiResponse, PaginatedResponse, IAccount } from '@/lib/types';

export async function GET(request: NextRequest): Promise<NextResponse<PaginatedResponse<IAccount>>> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const filters = {
      type: searchParams.get('type') || undefined,
      status: searchParams.get('status') || undefined,
      broker: searchParams.get('broker') || undefined,
      search: searchParams.get('search') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    const validation = accountFiltersSchema.safeParse(filters);
    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: formatZodError(validation.error) },
        data: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      }, { status: 400 });
    }

    const result = await accountService.getAccounts(validation.data);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[API] GET /api/accounts error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch accounts' },
      data: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<IAccount>>> {
  try {
    const body = await request.json();
    const validation = createAccountSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: formatZodError(validation.error) },
      }, { status: 400 });
    }

    const result = await accountService.createAccount(validation.data);
    const status = result.success ? 201 : 400;
    return NextResponse.json(result, { status });
  } catch (error) {
    console.error('[API] POST /api/accounts error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create account' },
    }, { status: 500 });
  }
}
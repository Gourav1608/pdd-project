import { NextRequest, NextResponse } from 'next/server';
import { killSwitchService } from '@/lib/services/killSwitch';
import type { ApiResponse } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<any[]>>> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50');

    const result = await killSwitchService.getHistory(limit);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[API] GET /api/kill-switch/history error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch kill switch history' },
      data: [],
    }, { status: 500 });
  }
}
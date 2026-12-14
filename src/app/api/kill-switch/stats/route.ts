import { NextRequest, NextResponse } from 'next/server';
import { killSwitchService } from '@/lib/services/killSwitch';
import type { ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<any>>> {
  try {
    const result = await killSwitchService.getStats();
    return NextResponse.json(result);
  } catch (error) {
    console.error('[API] GET /api/kill-switch/stats error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch kill switch stats' },
      data: null,
    }, { status: 500 });
  }
}
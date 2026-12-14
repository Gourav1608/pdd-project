import { NextRequest, NextResponse } from 'next/server';
import { AccountModel } from '@/lib/db/models';
import { orderSimulationSchema } from '@/lib/utils/validation';
import { formatZodError } from '@/lib/utils/validation';
import { simulateMirroring } from '@/lib/utils/sizing';
import connectDB from '@/lib/db/connect';
import type { ApiResponse, SimulationResult, MasterOrderInput, IAccount } from '@/lib/types';

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<SimulationResult>>> {
  try {
    await connectDB();

    const body = await request.json();
    const validation = orderSimulationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: formatZodError(validation.error) },
      }, { status: 400 });
    }

    const input = validation.data as MasterOrderInput;

    // Fetch master account
    const masterAccountDoc = await AccountModel.findOne({ accountId: input.masterAccountId });
    if (!masterAccountDoc) {
      return NextResponse.json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Master account ${input.masterAccountId} not found` },
      }, { status: 404 });
    }

    // Convert to plain object with string _id
    const masterAccount = {
      ...masterAccountDoc.toObject(),
      _id: masterAccountDoc._id.toString(),
    };

    // Fetch active child accounts with mirroring enabled
    const childAccounts = await AccountModel.find({
      type: 'child',
      status: 'active',
      'mirrorConfig.isEnabled': true,
    }).lean();

    // Convert child accounts _id to string
    const formattedChildAccounts = childAccounts.map(acc => ({
      ...acc,
      _id: acc._id.toString(),
    })) as IAccount[];

    // Run simulation
    const currentPrices = { [input.symbol]: input.price };
    const simulation = simulateMirroring(
      {
        symbol: input.symbol,
        side: input.side,
        quantity: input.quantity,
        price: input.price,
      },
      masterAccount,
      formattedChildAccounts,
      currentPrices
    );

    return NextResponse.json({ success: true, data: simulation });
  } catch (error) {
    console.error('[API] POST /api/orders/simulate error:', error);
    return NextResponse.json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error instanceof Error ? error.message : 'Failed to simulate order' },
    }, { status: 500 });
  }
}
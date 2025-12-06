import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { timeLeft, playerId } = await request.json();
    const { code } = params;

    const room = await prisma.gameRoom.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!room || room.hostId !== playerId) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    await prisma.gameRoom.update({
      where: { code: code.toUpperCase() },
      data: { timeLeft },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating timer:', error);
    return NextResponse.json({ error: 'Failed to update timer' }, { status: 500 });
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { word, playerId } = await request.json();
    const { code } = params;

    const room = await prisma.gameRoom.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!room || room.gameState !== 'playing') {
      return NextResponse.json({ message: 'Game not active' }, { status: 400 });
    }

    const updatedWords = [...(room.usedWords || []), word];

    await prisma.gameRoom.update({
      where: { code: code.toUpperCase() },
      data: { usedWords: updatedWords },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error submitting word:', error);
    return NextResponse.json({ error: 'Failed to submit word' }, { status: 500 });
  }
}


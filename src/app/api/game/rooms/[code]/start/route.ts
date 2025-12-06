import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { gameMode, selectedLetter, targetWord, playerId } = await request.json();
    const { code } = params;

    if (!playerId) {
      return NextResponse.json({ message: 'Player ID required' }, { status: 400 });
    }

    const room = await prisma.gameRoom.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!room) {
      return NextResponse.json({ message: 'Room not found' }, { status: 404 });
    }

    if (room.hostId !== playerId) {
      return NextResponse.json({ message: 'Only host can start the game' }, { status: 403 });
    }

    const updatedRoom = await prisma.gameRoom.update({
      where: { code: code.toUpperCase() },
      data: {
        gameMode,
        gameState: 'playing',
        selectedLetter,
        targetWord,
        currentPlayerIndex: 0,
        timeLeft: 30,
        timerActive: true,
        usedWords: [],
      },
    });

    return NextResponse.json(updatedRoom);
  } catch (error) {
    console.error('Error starting game:', error);
    return NextResponse.json({ error: 'Failed to start game' }, { status: 500 });
  }
}


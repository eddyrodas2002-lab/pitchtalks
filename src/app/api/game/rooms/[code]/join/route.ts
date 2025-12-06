import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { playerName, playerId } = await request.json();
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

    const players = room.players as any[];
    
    if (players.some((p) => p.id === playerId)) {
      return NextResponse.json(room);
    }

    if (players.length >= 4) {
      return NextResponse.json({ message: 'Room is full' }, { status: 400 });
    }

    if (room.gameState === 'playing') {
      return NextResponse.json({ message: 'Game already started' }, { status: 400 });
    }

    const updatedPlayers = [
      ...players,
      {
        id: playerId,
        name: playerName || 'Player',
        isHost: false,
        isReady: false,
      },
    ];

    const updatedRoom = await prisma.gameRoom.update({
      where: { code: code.toUpperCase() },
      data: { players: updatedPlayers },
    });

    return NextResponse.json(updatedRoom);
  } catch (error) {
    console.error('Error joining room:', error);
    return NextResponse.json({ error: 'Failed to join room' }, { status: 500 });
  }
}


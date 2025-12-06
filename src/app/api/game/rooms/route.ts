import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function POST(request: NextRequest) {
  try {
    const { playerName, playerId } = await request.json();
    
    if (!playerId) {
      return NextResponse.json({ message: 'Player ID required' }, { status: 400 });
    }

    // Generate unique room code
    let code = generateRoomCode();
    let exists = await prisma.gameRoom.findUnique({ where: { code } });
    while (exists) {
      code = generateRoomCode();
      exists = await prisma.gameRoom.findUnique({ where: { code } });
    }

    const room = await prisma.gameRoom.create({
      data: {
        code,
        hostId: playerId,
        players: [
          {
            id: playerId,
            name: playerName || 'Player',
            isHost: true,
            isReady: false,
          },
        ],
        gameState: 'waiting',
      },
    });

    return NextResponse.json(room);
  } catch (error) {
    console.error('Error creating room:', error);
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }
}


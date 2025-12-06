import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { playerId, ready } = await request.json();
    const { code } = params;

    const room = await prisma.gameRoom.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!room) {
      return NextResponse.json({ message: 'Room not found' }, { status: 404 });
    }

    const players = room.players as any[];
    const updatedPlayers = players.map((p) =>
      p.id === playerId ? { ...p, isReady: ready } : p
    );

    await prisma.gameRoom.update({
      where: { code: code.toUpperCase() },
      data: { players: updatedPlayers },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating player ready status:', error);
    return NextResponse.json({ error: 'Failed to update ready status' }, { status: 500 });
  }
}


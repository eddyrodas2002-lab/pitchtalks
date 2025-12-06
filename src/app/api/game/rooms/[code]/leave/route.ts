import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { playerId } = await request.json();
    const { code } = params;

    const room = await prisma.gameRoom.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!room) {
      return NextResponse.json({ message: 'Room not found' }, { status: 404 });
    }

    const players = room.players as any[];
    const updatedPlayers = players.filter((p) => p.id !== playerId);

    if (updatedPlayers.length === 0) {
      // Delete room if empty
      await prisma.gameRoom.delete({
        where: { code: code.toUpperCase() },
      });
      return NextResponse.json({ deleted: true });
    }

    // If host left, assign new host
    let newHostId = room.hostId;
    if (room.hostId === playerId && updatedPlayers.length > 0) {
      newHostId = updatedPlayers[0].id;
      updatedPlayers[0].isHost = true;
    }

    const updatedRoom = await prisma.gameRoom.update({
      where: { code: code.toUpperCase() },
      data: {
        players: updatedPlayers,
        hostId: newHostId,
      },
    });

    return NextResponse.json(updatedRoom);
  } catch (error) {
    console.error('Error leaving room:', error);
    return NextResponse.json({ error: 'Failed to leave room' }, { status: 500 });
  }
}


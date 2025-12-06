// Supabase Realtime client for Pitchtalks game
'use client';

import { supabase } from '@/lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
}

export interface GameRoom {
  id: string;
  code: string;
  hostId: string;
  players: Player[];
  gameMode: string | null;
  gameState: 'waiting' | 'playing' | 'finished';
  usedWords: string[];
  currentPlayerIndex: number;
  timeLeft: number;
  timerActive: boolean;
  selectedLetter?: string;
  targetWord?: string;
  createdAt: string;
  updatedAt: string;
}

let currentChannel: RealtimeChannel | null = null;

export function subscribeToRoom(
  roomCode: string,
  callbacks: {
    onRoomUpdate?: (room: GameRoom) => void;
    onPlayerJoined?: (player: Player, room: GameRoom) => void;
    onPlayerLeft?: (playerId: string, room: GameRoom | null) => void;
    onGameStarted?: (room: GameRoom) => void;
    onWordSubmitted?: (word: string, playerId: string, room: GameRoom) => void;
    onTimerUpdated?: (timeLeft: number) => void;
    onPlayerReadyUpdated?: (playerId: string, ready: boolean, room: GameRoom) => void;
  }
) {
  // Unsubscribe from previous channel if exists
  if (currentChannel) {
    supabase.removeChannel(currentChannel);
  }

  // Subscribe to room changes
  currentChannel = supabase
    .channel(`room:${roomCode}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'game_rooms',
        filter: `code=eq.${roomCode}`,
      },
      async (payload) => {
        if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
          const room = payload.new as GameRoom;
          
          // Check if game started
          if (room.gameState === 'playing' && callbacks.onGameStarted) {
            callbacks.onGameStarted(room);
          } else {
            callbacks.onRoomUpdate?.(room);
          }
        }
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log('Subscribed to room:', roomCode);
      }
    });

  return currentChannel;
}

export function unsubscribeFromRoom() {
  if (currentChannel) {
    supabase.removeChannel(currentChannel);
    currentChannel = null;
  }
}

// API functions
export async function createRoom(playerName: string, playerId: string): Promise<GameRoom> {
  const response = await fetch('/api/game/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerName, playerId }),
  });

  if (!response.ok) {
    throw new Error('Failed to create room');
  }

  return response.json();
}

export async function joinRoom(roomCode: string, playerName: string, playerId: string): Promise<GameRoom> {
  const response = await fetch(`/api/game/rooms/${roomCode}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerName, playerId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to join room');
  }

  return response.json();
}

export async function leaveRoom(roomCode: string, playerId: string): Promise<void> {
  await fetch(`/api/game/rooms/${roomCode}/leave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId }),
  });
}

export async function startGame(
  roomCode: string,
  gameMode: string,
  playerId: string,
  selectedLetter?: string,
  targetWord?: string
): Promise<GameRoom> {
  const response = await fetch(`/api/game/rooms/${roomCode}/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameMode, selectedLetter, targetWord, playerId }),
  });

  if (!response.ok) {
    throw new Error('Failed to start game');
  }

  return response.json();
}

export async function submitWord(roomCode: string, word: string, playerId: string): Promise<void> {
  await fetch(`/api/game/rooms/${roomCode}/word`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ word, playerId }),
  });
}

export async function updateTimer(roomCode: string, timeLeft: number, playerId: string): Promise<void> {
  await fetch(`/api/game/rooms/${roomCode}/timer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ timeLeft, playerId }),
  });
}

export async function setPlayerReady(roomCode: string, playerId: string, ready: boolean): Promise<void> {
  await fetch(`/api/game/rooms/${roomCode}/ready`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerId, ready }),
  });
}


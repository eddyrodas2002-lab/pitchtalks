// Socket.io client wrapper for Pitchtalks game
'use client';

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const url = process.env.NEXT_PUBLIC_SOCKET_URL || window.location.origin;
    console.log('Connecting to Socket.io server at:', url);
    socket = io(url, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });
    
    socket.on('connect', () => {
      console.log('Socket.io connected:', socket?.id);
    });
    
    socket.on('disconnect', (reason) => {
      console.log('Socket.io disconnected:', reason);
    });
    
    socket.on('connect_error', (error) => {
      console.error('Socket.io connection error:', error);
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export interface RoomEvents {
  'room-created': (data: { room: any }) => void;
  'room-joined': (data: { room: any }) => void;
  'join-error': (data: { message: string }) => void;
  'player-joined': (data: { player: any; room: any }) => void;
  'player-left': (data: { playerId: string; room: any }) => void;
  'room-closed': () => void;
  'game-started': (data: { room: any }) => void;
  'word-submitted': (data: { word: string; playerId: string; room: any }) => void;
  'timer-updated': (data: { timeLeft: number }) => void;
  'player-ready-updated': (data: { playerId: string; ready: boolean; room: any }) => void;
  'room-state': (data: { room: any }) => void;
}

export function emit(event: string, data?: any) {
  const s = getSocket();
  s.emit(event, data);
}

export function on<K extends keyof RoomEvents>(event: K, callback: RoomEvents[K]) {
  const s = getSocket();
  s.on(event, callback as any);
}

export function off<K extends keyof RoomEvents>(event: K, callback?: RoomEvents[K]) {
  const s = getSocket();
  if (callback) {
    s.off(event, callback as any);
  } else {
    s.off(event);
  }
}


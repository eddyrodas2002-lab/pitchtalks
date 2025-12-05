// Game server for managing online multiplayer lobbies
// This will be used with Socket.io for real-time communication

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
}

export interface GameRoom {
  code: string;
  hostId: string;
  players: Player[];
  gameMode: 'letter' | 'rhyming' | null;
  gameState: 'waiting' | 'playing' | 'finished';
  selectedLetter?: string;
  targetWord?: string;
  usedWords: string[];
  currentPlayerIndex: number;
  timeLeft: number;
  timerActive: boolean;
  createdAt: Date;
}

// In-memory storage for rooms (in production, use Redis or database)
const rooms = new Map<string, GameRoom>();

export function generateRoomCode(): string {
  // Generate a 6-character alphanumeric code
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function createRoom(hostId: string, hostName: string): GameRoom {
  const code = generateRoomCode();
  
  // Make sure code is unique
  while (rooms.has(code)) {
    const newCode = generateRoomCode();
    if (!rooms.has(newCode)) {
      code = newCode;
      break;
    }
  }
  
  const room: GameRoom = {
    code,
    hostId,
    players: [
      {
        id: hostId,
        name: hostName,
        isHost: true,
        isReady: false,
      },
    ],
    gameMode: null,
    gameState: 'waiting',
    usedWords: [],
    currentPlayerIndex: 0,
    timeLeft: 30,
    timerActive: false,
    createdAt: new Date(),
  };
  
  rooms.set(code, room);
  return room;
}

export function joinRoom(code: string, playerId: string, playerName: string): GameRoom | null {
  const room = rooms.get(code.toUpperCase());
  if (!room) {
    return null;
  }
  
  // Check if player already in room
  if (room.players.some(p => p.id === playerId)) {
    return room;
  }
  
  // Check if room is full (max 4 players)
  if (room.players.length >= 4) {
    return null;
  }
  
  // Check if game has started
  if (room.gameState === 'playing') {
    return null;
  }
  
  room.players.push({
    id: playerId,
    name: playerName,
    isHost: false,
    isReady: false,
  });
  
  return room;
}

export function leaveRoom(code: string, playerId: string): GameRoom | null {
  const room = rooms.get(code.toUpperCase());
  if (!room) {
    return null;
  }
  
  room.players = room.players.filter(p => p.id !== playerId);
  
  // If host left, assign new host or delete room
  if (room.hostId === playerId) {
    if (room.players.length > 0) {
      room.hostId = room.players[0].id;
      room.players[0].isHost = true;
    } else {
      // No players left, delete room
      rooms.delete(code.toUpperCase());
      return null;
    }
  }
  
  return room;
}

export function getRoom(code: string): GameRoom | null {
  return rooms.get(code.toUpperCase()) || null;
}

export function updateRoom(code: string, updates: Partial<GameRoom>): GameRoom | null {
  const room = rooms.get(code.toUpperCase());
  if (!room) {
    return null;
  }
  
  Object.assign(room, updates);
  return room;
}

export function deleteRoom(code: string): boolean {
  return rooms.delete(code.toUpperCase());
}

// Cleanup old rooms (run periodically)
export function cleanupOldRooms(maxAgeMinutes: number = 60) {
  const now = new Date();
  for (const [code, room] of rooms.entries()) {
    const ageMinutes = (now.getTime() - room.createdAt.getTime()) / (1000 * 60);
    if (ageMinutes > maxAgeMinutes) {
      rooms.delete(code);
    }
  }
}

// Run cleanup every 30 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => cleanupOldRooms(60), 30 * 60 * 1000);
}


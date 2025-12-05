// Lobby Manager - manages game rooms and player connections
// This will be used by the Socket.io server

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
}

export interface GameLobby {
  roomCode: string;
  hostId: string;
  players: Player[];
  gameMode: 'letter' | 'rhyming' | null;
  gameStarted: boolean;
  maxPlayers: number;
  createdAt: number;
}

class LobbyManager {
  private lobbies: Map<string, GameLobby> = new Map();
  private playerToRoom: Map<string, string> = new Map(); // playerId -> roomCode

  generateRoomCode(): string {
    // Generate a 6-character alphanumeric code
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  createLobby(hostId: string, hostName: string, maxPlayers: number = 4): GameLobby {
    // Check if player is already in a lobby
    if (this.playerToRoom.has(hostId)) {
      const existingRoom = this.playerToRoom.get(hostId)!;
      const existingLobby = this.lobbies.get(existingRoom);
      if (existingLobby && !existingLobby.gameStarted) {
        return existingLobby; // Return existing lobby
      }
    }

    let roomCode = this.generateRoomCode();
    // Ensure unique room code
    while (this.lobbies.has(roomCode)) {
      roomCode = this.generateRoomCode();
    }

    const lobby: GameLobby = {
      roomCode,
      hostId,
      players: [{
        id: hostId,
        name: hostName,
        isHost: true,
        isReady: false,
      }],
      gameMode: null,
      gameStarted: false,
      maxPlayers,
      createdAt: Date.now(),
    };

    this.lobbies.set(roomCode, lobby);
    this.playerToRoom.set(hostId, roomCode);
    return lobby;
  }

  joinLobby(roomCode: string, playerId: string, playerName: string): { success: boolean; lobby?: GameLobby; error?: string } {
    const lobby = this.lobbies.get(roomCode.toUpperCase());

    if (!lobby) {
      return { success: false, error: 'Room not found' };
    }

    if (lobby.gameStarted) {
      return { success: false, error: 'Game has already started' };
    }

    if (lobby.players.length >= lobby.maxPlayers) {
      return { success: false, error: 'Room is full' };
    }

    // Check if player is already in this lobby
    if (lobby.players.some(p => p.id === playerId)) {
      return { success: true, lobby };
    }

    // Add player to lobby
    lobby.players.push({
      id: playerId,
      name: playerName,
      isHost: false,
      isReady: false,
    });

    this.playerToRoom.set(playerId, roomCode.toUpperCase());
    return { success: true, lobby };
  }

  leaveLobby(playerId: string): { success: boolean; lobby?: GameLobby } {
    const roomCode = this.playerToRoom.get(playerId);
    if (!roomCode) {
      return { success: false };
    }

    const lobby = this.lobbies.get(roomCode);
    if (!lobby) {
      this.playerToRoom.delete(playerId);
      return { success: false };
    }

    // Remove player from lobby
    lobby.players = lobby.players.filter(p => p.id !== playerId);
    this.playerToRoom.delete(playerId);

    // If host left, assign new host or delete lobby
    if (lobby.hostId === playerId) {
      if (lobby.players.length > 0) {
        lobby.hostId = lobby.players[0].id;
        lobby.players[0].isHost = true;
      } else {
        // No players left, delete lobby
        this.lobbies.delete(roomCode);
        return { success: true };
      }
    }

    return { success: true, lobby };
  }

  getLobby(roomCode: string): GameLobby | undefined {
    return this.lobbies.get(roomCode.toUpperCase());
  }

  getLobbyByPlayer(playerId: string): GameLobby | undefined {
    const roomCode = this.playerToRoom.get(playerId);
    if (!roomCode) return undefined;
    return this.lobbies.get(roomCode);
  }

  setGameMode(roomCode: string, gameMode: 'letter' | 'rhyming'): boolean {
    const lobby = this.lobbies.get(roomCode.toUpperCase());
    if (!lobby) return false;
    lobby.gameMode = gameMode;
    return true;
  }

  setPlayerReady(roomCode: string, playerId: string, ready: boolean): boolean {
    const lobby = this.lobbies.get(roomCode.toUpperCase());
    if (!lobby) return false;
    const player = lobby.players.find(p => p.id === playerId);
    if (!player) return false;
    player.isReady = ready;
    return true;
  }

  startGame(roomCode: string): boolean {
    const lobby = this.lobbies.get(roomCode.toUpperCase());
    if (!lobby) return false;
    if (lobby.gameStarted) return false;
    if (lobby.players.length < 1) return false;
    lobby.gameStarted = true;
    return true;
  }

  cleanupOldLobbies(maxAge: number = 3600000): void {
    // Remove lobbies older than maxAge (default 1 hour)
    const now = Date.now();
    for (const [roomCode, lobby] of this.lobbies.entries()) {
      if (now - lobby.createdAt > maxAge && !lobby.gameStarted) {
        // Remove all players from this lobby
        lobby.players.forEach(player => {
          this.playerToRoom.delete(player.id);
        });
        this.lobbies.delete(roomCode);
      }
    }
  }
}

// Singleton instance
export const lobbyManager = new LobbyManager();

// Cleanup old lobbies every 10 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    lobbyManager.cleanupOldLobbies();
  }, 600000); // 10 minutes
}


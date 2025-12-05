// Custom Next.js server with Socket.io support
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
// Always bind to 0.0.0.0 in Docker to accept connections from host
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Simple in-memory room storage (in production, use Redis or database)
const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function createRoom(hostId, hostName) {
  let code = generateRoomCode();
  while (rooms.has(code)) {
    code = generateRoomCode();
  }
  
  const room = {
    code,
    hostId,
    players: [{ id: hostId, name: hostName, isHost: true, isReady: false }],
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

function joinRoom(code, playerId, playerName) {
  const room = rooms.get(code.toUpperCase());
  if (!room) return null;
  if (room.players.some(p => p.id === playerId)) return room;
  if (room.players.length >= 4) return null;
  if (room.gameState === 'playing') return null;
  
  room.players.push({ id: playerId, name: playerName, isHost: false, isReady: false });
  return room;
}

function leaveRoom(code, playerId) {
  const room = rooms.get(code.toUpperCase());
  if (!room) return null;
  
  room.players = room.players.filter(p => p.id !== playerId);
  
  if (room.hostId === playerId) {
    if (room.players.length > 0) {
      room.hostId = room.players[0].id;
      room.players[0].isHost = true;
    } else {
      rooms.delete(code.toUpperCase());
      return null;
    }
  }
  
  return room;
}

function getRoom(code) {
  return rooms.get(code.toUpperCase()) || null;
}

function updateRoom(code, updates) {
  const room = rooms.get(code.toUpperCase());
  if (!room) return null;
  Object.assign(room, updates);
  return room;
}

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Set up Socket.io
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('create-room', (data) => {
      const { playerName } = data;
      const room = createRoom(socket.id, playerName || 'Player');
      socket.join(room.code);
      socket.emit('room-created', { room });
      console.log(`Room created: ${room.code} by ${socket.id}`);
    });

    socket.on('join-room', (data) => {
      const { code, playerName } = data;
      const room = joinRoom(code, socket.id, playerName || 'Player');
      
      if (!room) {
        socket.emit('join-error', { message: 'Room not found or full' });
        return;
      }
      
      socket.join(code.toUpperCase());
      socket.emit('room-joined', { room });
      socket.to(code.toUpperCase()).emit('player-joined', { 
        player: room.players.find(p => p.id === socket.id),
        room 
      });
      console.log(`${socket.id} joined room ${code}`);
    });

    socket.on('leave-room', (data) => {
      const { code } = data;
      const room = leaveRoom(code, socket.id);
      
      socket.leave(code.toUpperCase());
      socket.to(code.toUpperCase()).emit('player-left', { 
        playerId: socket.id,
        room: room || null
      });
      
      if (!room) {
        socket.to(code.toUpperCase()).emit('room-closed');
      }
    });

    socket.on('start-game', (data) => {
      const { code, gameMode, selectedLetter, targetWord } = data;
      const room = getRoom(code);
      
      if (!room || room.hostId !== socket.id) {
        socket.emit('error', { message: 'Only host can start the game' });
        return;
      }
      
      const updatedRoom = updateRoom(code, {
        gameMode,
        gameState: 'playing',
        selectedLetter,
        targetWord,
        currentPlayerIndex: 0,
        timeLeft: 30,
        timerActive: true,
        usedWords: [],
      });
      
      if (updatedRoom) {
        io.to(code.toUpperCase()).emit('game-started', { room: updatedRoom });
      }
    });

    socket.on('submit-word', (data) => {
      const { code, word } = data;
      const room = getRoom(code);
      
      if (!room || room.gameState !== 'playing') return;
      
      const updatedWords = [...room.usedWords, word];
      const updatedRoom = updateRoom(code, { usedWords: updatedWords });
      
      if (updatedRoom) {
        io.to(code.toUpperCase()).emit('word-submitted', { 
          word,
          playerId: socket.id,
          room: updatedRoom 
        });
      }
    });

    socket.on('timer-update', (data) => {
      const { code, timeLeft } = data;
      const room = getRoom(code);
      
      if (room && room.hostId === socket.id) {
        const updatedRoom = updateRoom(code, { timeLeft });
        if (updatedRoom) {
          socket.to(code.toUpperCase()).emit('timer-updated', { timeLeft });
        }
      }
    });

    socket.on('player-ready', (data) => {
      const { code, ready } = data;
      const room = getRoom(code);
      
      if (room) {
        const player = room.players.find(p => p.id === socket.id);
        if (player) {
          player.isReady = ready;
          io.to(code.toUpperCase()).emit('player-ready-updated', { 
            playerId: socket.id,
            ready,
            room 
          });
        }
      }
    });

    socket.on('get-room-state', (data) => {
      const { code } = data;
      const room = getRoom(code);
      socket.emit('room-state', { room });
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      for (const [code, room] of rooms.entries()) {
        if (room.players.some(p => p.id === socket.id)) {
          const updatedRoom = leaveRoom(code, socket.id);
          if (updatedRoom) {
            io.to(code.toUpperCase()).emit('player-left', { 
              playerId: socket.id,
              room: updatedRoom
            });
          } else {
            io.to(code.toUpperCase()).emit('room-closed');
          }
        }
      }
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, hostname, () => {
      // Show localhost in the log for user convenience, even though we bind to 0.0.0.0
      console.log(`> Ready on http://localhost:${port}`);
      console.log(`> Socket.io server running`);
    });
});

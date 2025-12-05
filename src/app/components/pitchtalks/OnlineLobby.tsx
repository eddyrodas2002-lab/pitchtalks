'use client';

import { useState, useEffect } from 'react';
import { getSocket, emit, on, off, disconnectSocket } from '@/lib/pitchtalks/socketClient';

interface OnlineLobbyProps {
  onBack: () => void;
  onStartGame: (roomCode: string, playerId: string, isHost: boolean) => void;
}

export default function OnlineLobby({ onBack, onStartGame }: OnlineLobbyProps) {
  const [mode, setMode] = useState<'create' | 'join' | null>(null);
  const [roomCode, setRoomCode] = useState<string>('');
  const [playerName, setPlayerName] = useState<string>('');
  const [room, setRoom] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    const socket = getSocket();
    
    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
      setError('');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setError('Failed to connect to server. Please refresh the page.');
      setIsConnected(false);
    });

    on('room-created', (data) => {
      setRoom(data.room);
      setError('');
    });

    on('room-joined', (data) => {
      setRoom(data.room);
      setError('');
    });

    on('join-error', (data) => {
      setError(data.message);
    });

    on('player-joined', (data) => {
      setRoom(data.room);
    });

    on('player-left', (data) => {
      if (data.room) {
        setRoom(data.room);
      } else {
        setError('Room was closed by host');
        setRoom(null);
      }
    });

    on('game-started', (data) => {
      const socket = getSocket();
      if (!socket.id) return;
      const player = data.room.players.find((p: any) => p.id === socket.id);
      if (player) {
        // Store room info and trigger game start
        onStartGame(data.room.code, socket.id, player.isHost);
        // The parent component will handle showing the game
      }
    });

    return () => {
      off('room-created');
      off('room-joined');
      off('join-error');
      off('player-joined');
      off('player-left');
      off('game-started');
    };
  }, [onStartGame]);

  const handleCreateRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    emit('create-room', { playerName: playerName.trim() });
  };

  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!roomCode.trim()) {
      setError('Please enter a room code');
      return;
    }
    emit('join-room', { code: roomCode.trim().toUpperCase(), playerName: playerName.trim() });
  };

  const handleStartGame = (gameMode: 'letter' | 'rhyming') => {
    if (!room) return;
    
    const socket = getSocket();
    if (room.hostId !== socket.id) {
      setError('Only the host can start the game');
      return;
    }

    emit('start-game', { 
      code: room.code, 
      gameMode,
      // selectedLetter and targetWord will be set when game actually starts
    });
  };

  const handleLeaveRoom = () => {
    if (room) {
      emit('leave-room', { code: room.code });
      setRoom(null);
      setRoomCode('');
    }
  };

  if (!isConnected) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-green-200">
          <h2 className="text-3xl font-bold text-green-700 mb-4 text-center">
            Connecting...
          </h2>
          <p className="text-center text-gray-600">
            Please wait while we connect to the game server.
          </p>
        </div>
      </div>
    );
  }

  if (room) {
    const socket = getSocket();
    const currentPlayer = room.players.find((p: any) => p.id === socket.id);
    const isHost = currentPlayer?.isHost || false;

    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="mb-4 text-green-600 hover:text-green-800 font-semibold"
        >
          ← Back to Menu
        </button>

        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-green-200 mb-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-green-700">Room Code</h2>
              <div className="mt-2 p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                <div className="text-5xl font-bold text-green-600 text-center tracking-widest mb-2">
                  {room.code}
                </div>
                {isHost && (
                  <p className="text-center text-sm text-gray-600">
                    Share this code with your friends so they can join!
                  </p>
                )}
              </div>
              <p className="text-gray-600 mt-3">Players: {room.players.length}/4</p>
            </div>
            <button
              onClick={handleLeaveRoom}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg"
            >
              Leave Room
            </button>
          </div>

          {isHost && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-semibold text-blue-800 mb-2">📱 How to invite friends:</p>
              <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
                <li>Share the room code <strong>{room.code}</strong> with your friends</li>
                <li>They go to the same website and click &quot;Play Online with Friends&quot;</li>
                <li>They select &quot;Join Room&quot; and enter the code</li>
                <li>Once everyone joins, click &quot;Start Game&quot; below</li>
              </ol>
            </div>
          )}

          <div className="mb-4">
            <h3 className="font-semibold text-green-700 mb-2">Players:</h3>
            <div className="space-y-2">
              {room.players.map((player: any) => (
                <div
                  key={player.id}
                  className={`p-3 rounded-lg border-2 ${
                    player.isHost
                      ? 'bg-green-100 border-green-400'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">
                      {player.name} {player.isHost && '(Host)'}
                    </span>
                    {player.isReady && <span className="text-green-600">✓ Ready</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {isHost && room.players.length > 1 && (
            <div className="space-y-2">
              <p className="font-semibold text-green-700 mb-2">Start Game:</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleStartGame('letter')}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg"
                >
                  Start Letter Game
                </button>
                <button
                  onClick={() => handleStartGame('rhyming')}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg"
                >
                  Start Rhyming Game
                </button>
              </div>
            </div>
          )}

          {!isHost && (
            <p className="text-gray-600 text-center">
              Waiting for host to start the game...
            </p>
          )}

          {room.players.length === 1 && (
            <p className="text-gray-600 text-center">
              Waiting for other players to join...
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={onBack}
        className="mb-4 text-green-600 hover:text-green-800 font-semibold"
      >
        ← Back to Menu
      </button>

      <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-green-200">
        <h2 className="text-3xl font-bold text-green-700 mb-6 text-center">
          Online Multiplayer
        </h2>

        {!mode ? (
          <div className="space-y-4">
            <button
              onClick={() => setMode('create')}
              className="w-full p-6 bg-green-100 hover:bg-green-200 border-2 border-green-300 rounded-lg text-xl font-semibold text-green-700"
            >
              Create Room
            </button>
            <button
              onClick={() => setMode('join')}
              className="w-full p-6 bg-green-100 hover:bg-green-200 border-2 border-green-300 rounded-lg text-xl font-semibold text-green-700"
            >
              Join Room
            </button>
          </div>
        ) : mode === 'create' ? (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-4">
              <p className="font-semibold text-green-800 mb-2">🎮 Creating a room:</p>
              <p className="text-sm text-green-700">
                You&apos;ll get a unique room code to share with friends. They can join using that code!
              </p>
            </div>
            <div>
              <label className="block text-green-700 font-semibold mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full p-3 border-2 border-green-300 rounded-lg"
                placeholder="Enter your name"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && playerName.trim()) {
                    handleCreateRoom();
                  }
                }}
              />
            </div>
            <button
              onClick={handleCreateRoom}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg"
              disabled={!playerName.trim()}
            >
              Create Room
            </button>
            <button
              onClick={() => setMode(null)}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-6 rounded-lg"
            >
              Back
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
              <p className="font-semibold text-blue-800 mb-2">👥 Joining a friend&apos;s game?</p>
              <p className="text-sm text-blue-700">
                Ask your friend for the 6-character room code (like &quot;ABC123&quot;), then enter it below!
              </p>
            </div>
            <div>
              <label className="block text-green-700 font-semibold mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full p-3 border-2 border-green-300 rounded-lg"
                placeholder="Enter your name"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && playerName.trim() && roomCode.trim()) {
                    handleJoinRoom();
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-green-700 font-semibold mb-2">
                Room Code
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                className="w-full p-4 border-2 border-green-300 rounded-lg text-3xl font-bold text-center tracking-widest"
                placeholder="ABC123"
                maxLength={6}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && playerName.trim() && roomCode.trim()) {
                    handleJoinRoom();
                  }
                }}
              />
              <p className="text-xs text-gray-500 mt-1 text-center">
                Enter the 6-character code your friend gave you
              </p>
            </div>
            <button
              onClick={handleJoinRoom}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg"
              disabled={!playerName.trim() || !roomCode.trim() || roomCode.length !== 6}
            >
              Join Room
            </button>
            <button
              onClick={() => setMode(null)}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-6 rounded-lg"
            >
              Back
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-100 text-red-800 rounded-lg">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

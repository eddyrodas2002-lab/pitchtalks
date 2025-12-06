'use client';

import { useState } from 'react';
import LetterGame from '@/app/components/pitchtalks/LetterGame';
import RhymingGame from '@/app/components/pitchtalks/RhymingGame';
import GameModeSelector from '@/app/components/pitchtalks/GameModeSelector';
import OnlineLobby from '@/app/components/pitchtalks/OnlineLobby';
import HideNavigation from '@/app/components/pitchtalks/HideNavigation';

export const dynamic = 'force-dynamic';

export type GameMode = 'letter' | 'rhyming' | null;
export type PlayMode = 'local' | 'online' | null;

export default function PitchtalksPage() {
  const [gameMode, setGameMode] = useState<GameMode>(null);
  const [playMode, setPlayMode] = useState<PlayMode>(null);
  const [playerCount, setPlayerCount] = useState<number>(1);
  const [onlineRoomCode, setOnlineRoomCode] = useState<string>('');
  const [onlinePlayerId, setOnlinePlayerId] = useState<string>('');
  const [isOnlineHost, setIsOnlineHost] = useState<boolean>(false);

  const handleModeSelect = (mode: GameMode, players: number, online?: boolean) => {
    if (online) {
      setPlayMode('online');
    } else {
      setGameMode(mode);
      setPlayerCount(players);
      setPlayMode('local');
    }
  };

  const handleBackToMenu = () => {
    setGameMode(null);
    setPlayMode(null);
    setOnlineRoomCode('');
    setOnlinePlayerId('');
    setIsOnlineHost(false);
  };

  const handleOnlineStartGame = (roomCode: string, playerId: string, isHost: boolean) => {
    setOnlineRoomCode(roomCode);
    setOnlinePlayerId(playerId);
    setIsOnlineHost(isHost);
    // Game mode will be set when host starts the game via socket
  };

  return (
    <>
      <HideNavigation />
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-white" style={{ paddingTop: 0 }}>
        <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-green-600 mb-2">Pitchtalks</h1>
          <p className="text-green-700 text-lg">Word Games for Everyone</p>
        </div>

        {playMode === 'online' ? (
          <OnlineLobby 
            onStartGame={handleOnlineStartGame}
            onBack={handleBackToMenu}
          />
        ) : !gameMode ? (
          <GameModeSelector onSelectMode={handleModeSelect} />
        ) : gameMode === 'letter' ? (
          <LetterGame 
            playerCount={playerCount} 
            onBack={handleBackToMenu}
          />
        ) : (
          <RhymingGame 
            playerCount={playerCount} 
            onBack={handleBackToMenu}
          />
        )}
        </div>
      </div>
    </>
  );
}


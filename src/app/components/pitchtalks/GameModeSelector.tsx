'use client';

import { useState } from 'react';
import { GameMode } from '@/app/pitchtalks/page';

interface GameModeSelectorProps {
  onSelectMode: (mode: GameMode, players: number, online?: boolean) => void;
}

export default function GameModeSelector({ onSelectMode }: GameModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode>(null);
  const [playerCount, setPlayerCount] = useState<number>(1);

  const handleModeClick = (mode: GameMode) => {
    setSelectedMode(mode);
  };

  const handleStart = () => {
    if (selectedMode) {
      onSelectMode(selectedMode, playerCount, false);
    }
  };

  const handleOnlinePlay = () => {
    onSelectMode(null, 0, true);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-green-200">
        <h2 className="text-3xl font-bold text-green-700 mb-6 text-center">
          Choose Your Game Mode
        </h2>

        <div className="space-y-4 mb-6">
          <button
            onClick={() => handleModeClick('letter')}
            className={`w-full p-6 rounded-lg border-2 transition-all ${
              selectedMode === 'letter'
                ? 'bg-green-100 border-green-500 text-green-800'
                : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
            }`}
          >
            <div className="text-xl font-semibold mb-2">Letter Game</div>
            <div className="text-sm text-gray-600">
              Pick a letter and take turns saying words that start with it. No repeats, no names!
            </div>
          </button>

          <button
            onClick={() => handleModeClick('rhyming')}
            className={`w-full p-6 rounded-lg border-2 transition-all ${
              selectedMode === 'rhyming'
                ? 'bg-green-100 border-green-500 text-green-800'
                : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
            }`}
          >
            <div className="text-xl font-semibold mb-2">Rhyming Game</div>
            <div className="text-sm text-gray-600">
              Rhyme with a random word. Last person who can keep rhyming wins!
            </div>
          </button>
        </div>

        {selectedMode && (
          <div className="mb-6">
            <label className="block text-green-700 font-semibold mb-2">
              Number of Players
            </label>
            <div className="flex gap-4">
              <button
                onClick={() => setPlayerCount(1)}
                className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                  playerCount === 1
                    ? 'bg-green-500 text-white border-green-600'
                    : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
                }`}
              >
                Solo
              </button>
              <button
                onClick={() => setPlayerCount(2)}
                className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                  playerCount === 2
                    ? 'bg-green-500 text-white border-green-600'
                    : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
                }`}
              >
                2 Players
              </button>
              <button
                onClick={() => setPlayerCount(3)}
                className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                  playerCount === 3
                    ? 'bg-green-500 text-white border-green-600'
                    : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
                }`}
              >
                3 Players
              </button>
              <button
                onClick={() => setPlayerCount(4)}
                className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                  playerCount === 4
                    ? 'bg-green-500 text-white border-green-600'
                    : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
                }`}
              >
                4 Players
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {selectedMode && (
            <button
              onClick={handleStart}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg text-xl transition-colors shadow-lg"
            >
              Start Local Game
            </button>
          )}
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink mx-4 text-gray-500">or</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>
          <button
            onClick={handleOnlinePlay}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-xl transition-colors shadow-lg"
          >
            🌐 Play Online with Friends
          </button>
        </div>
      </div>
    </div>
  );
}


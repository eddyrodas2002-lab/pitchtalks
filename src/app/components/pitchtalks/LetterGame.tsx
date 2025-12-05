'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { validateWord, isName, hasBeenUsed } from '@/app/lib/pitchtalks/wordValidation';
import { SpeechRecognitionService } from '@/app/lib/pitchtalks/speechRecognition';

interface LetterGameProps {
  playerCount: number;
  onBack: () => void;
  isOnline?: boolean;
  onlineLobby?: any;
}

export default function LetterGame({ playerCount, onBack, isOnline = false, onlineLobby }: LetterGameProps) {
  const [selectedLetter, setSelectedLetter] = useState<string>('');
  const [currentPlayer, setCurrentPlayer] = useState<number>(1);
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [inputWord, setInputWord] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [eliminatedPlayers, setEliminatedPlayers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const speechRecognitionRef = useRef<SpeechRecognitionService | null>(null);

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  useEffect(() => {
    // Initialize speech recognition
    if (typeof window !== 'undefined') {
      const speechService = new SpeechRecognitionService();
      speechRecognitionRef.current = speechService;
      setSpeechSupported(speechService.isSupported());
    }

    return () => {
      // Cleanup speech recognition on unmount
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stopListening();
      }
    };
  }, []);

  const getRemainingPlayers = useCallback(() => {
    return Array.from({ length: playerCount }, (_, i) => i + 1).filter(
      p => !eliminatedPlayers.includes(p)
    );
  }, [playerCount, eliminatedPlayers]);

  const moveToNextPlayer = useCallback(() => {
    const remaining = getRemainingPlayers();
    const currentIndex = remaining.indexOf(currentPlayer);
    const nextIndex = (currentIndex + 1) % remaining.length;
    setCurrentPlayer(remaining[nextIndex]);
    setTimerActive(true);
    setTimeLeft(30); // Reset to 30 seconds for next player
  }, [currentPlayer, getRemainingPlayers]);

  const handleTimeOut = useCallback(() => {
    setTimerActive(false);
    
    // Solo mode: Game over when time runs out
    if (playerCount === 1) {
      setGameOver(true);
      setUsedWords(prev => {
        setMessage(`Time's up! You found ${prev.length} word${prev.length !== 1 ? 's' : ''}!`);
        return prev;
      });
    } else {
      // Multiplayer: Eliminate player and continue
      setMessage(`Time's up! Player ${currentPlayer} is eliminated.`);
      setEliminatedPlayers(prev => {
        const newEliminated = [...prev, currentPlayer];
        const remainingPlayers = getRemainingPlayers();
        if (remainingPlayers.length <= 1) {
          setGameOver(true);
          setMessage(`Game Over! Player ${remainingPlayers[0]} wins!`);
        } else {
          moveToNextPlayer();
        }
        return newEliminated;
      });
    }
  }, [playerCount, currentPlayer, getRemainingPlayers, moveToNextPlayer]);

  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timerActive && timeLeft === 0) {
      handleTimeOut();
    }
  }, [timerActive, timeLeft, handleTimeOut]);

  // Stop listening when timer runs out or game ends
  useEffect(() => {
    if (gameOver || timeLeft === 0) {
      handleStopListening();
    }
  }, [gameOver, timeLeft]);

  useEffect(() => {
    if (gameStarted && !gameOver && inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentPlayer, gameStarted, gameOver]);

  const handleLetterSelect = (letter: string) => {
    setSelectedLetter(letter);
    setGameStarted(true);
    setTimerActive(true);
    setTimeLeft(30);
  };

  const handleStartListening = () => {
    if (!speechRecognitionRef.current || isListening) return;

    setIsListening(true);
    setMessage('🎤 Listening... Speak your word!');

    speechRecognitionRef.current.startListening(
      (text: string) => {
        setInputWord(text.toLowerCase());
        setIsListening(false);
        setMessage('✅ Word captured! Click Submit or speak again.');
      },
      (error: string) => {
        setIsListening(false);
        setMessage(`❌ ${error}`);
      }
    );
  };

  const handleStopListening = () => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stopListening();
      setIsListening(false);
      setMessage('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isListening) {
      handleStopListening();
      return;
    }
    
    if (!inputWord.trim()) {
      setMessage('Please enter a word!');
      return;
    }

    const word = inputWord.trim().toLowerCase();

    // Validate word - must be only letters and start with the selected letter
    if (!validateWord(word, selectedLetter.toLowerCase())) {
      if (!/^[a-z]+$/.test(word)) {
        setMessage('Word must contain only letters (no numbers or symbols)!');
      } else if (word.length < 2) {
        setMessage('Word must be at least 2 letters long!');
      } else {
        setMessage(`Word must start with the letter &quot;${selectedLetter.toUpperCase()}&quot;!`);
      }
      setInputWord('');
      return;
    }

    if (hasBeenUsed(word, usedWords)) {
      setMessage('This word has already been used!');
      setInputWord('');
      return;
    }

    if (isName(word)) {
      setMessage('No names allowed!');
      setInputWord('');
      return;
    }

    // Valid word!
    setUsedWords([...usedWords, word]);
    setMessage(`✅ &quot;${word}&quot; accepted!`);
    setInputWord('');
    
    // Solo mode: Don't move to next player, timer keeps running
    // Multiplayer: Move to next player after a brief delay
    if (playerCount > 1) {
      setTimeout(() => {
        moveToNextPlayer();
      }, 1500);
    } else {
      // Solo mode - timer continues, player can keep entering words
      // Timer is already running, no need to reset
    }
  };

  const getPlayerStatus = (playerNum: number) => {
    if (eliminatedPlayers.includes(playerNum)) {
      return 'eliminated';
    }
    if (currentPlayer === playerNum && !gameOver) {
      return 'active';
    }
    return 'waiting';
  };

  if (!gameStarted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-green-200">
          <button
            onClick={onBack}
            className="mb-4 text-green-600 hover:text-green-800 font-semibold"
          >
            ← Back to Menu
          </button>
          
          <h2 className="text-3xl font-bold text-green-700 mb-6 text-center">
            Select a Letter
          </h2>
          
          <div className="grid grid-cols-6 gap-3">
            {letters.map(letter => (
              <button
                key={letter}
                onClick={() => handleLetterSelect(letter)}
                className="p-4 bg-green-100 hover:bg-green-200 border-2 border-green-300 rounded-lg text-2xl font-bold text-green-700 transition-all hover:scale-105"
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gameOver) {
    const winner = playerCount === 1 ? null : getRemainingPlayers()[0];
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-green-200">
          <h2 className="text-4xl font-bold text-green-600 mb-4 text-center">
            🎉 Game Over! 🎉
          </h2>
          {playerCount === 1 ? (
            <p className="text-2xl text-center text-green-700 mb-6">
              Great job! You found {usedWords.length} word{usedWords.length !== 1 ? 's' : ''}!
            </p>
          ) : (
            <p className="text-2xl text-center text-green-700 mb-6">
              Player {winner} Wins!
            </p>
          )}
          <p className="text-center text-gray-600 mb-4">
            Total words used: {usedWords.length}
          </p>
          <div className="flex gap-4">
            <button
              onClick={onBack}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg"
            >
              Back to Menu
            </button>
            <button
              onClick={() => {
                setGameStarted(false);
                setGameOver(false);
                setSelectedLetter('');
                setUsedWords([]);
                setCurrentPlayer(1);
                setEliminatedPlayers([]);
                setMessage('');
                setTimeLeft(30);
              }}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg"
            >
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const remainingPlayers = getRemainingPlayers();

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="mb-4 text-green-600 hover:text-green-800 font-semibold"
      >
        ← Back to Menu
      </button>

      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-green-200 mb-4">
        <div className="text-center mb-4">
          <div className="text-6xl font-bold text-green-600 mb-2">
            {selectedLetter}
          </div>
          <p className="text-green-700">Words must start with this letter</p>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-green-700 font-semibold">Time Left:</span>
            <span className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-500' : 'text-green-600'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="w-full bg-green-100 rounded-full h-3">
            <div
              className="bg-green-600 h-3 rounded-full transition-all"
              style={{ width: `${(timeLeft / 30) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: playerCount }, (_, i) => i + 1).map(playerNum => {
          const status = getPlayerStatus(playerNum);
          return (
            <div
              key={playerNum}
              className={`p-4 rounded-lg border-2 ${
                status === 'active'
                  ? 'bg-green-500 text-white border-green-600'
                  : status === 'eliminated'
                  ? 'bg-gray-300 text-gray-600 border-gray-400'
                  : 'bg-green-100 text-green-700 border-green-300'
              }`}
            >
              <div className="font-bold text-lg">Player {playerNum}</div>
              <div className="text-sm mt-1">
                {status === 'active' && '🎯 Your Turn'}
                {status === 'eliminated' && '❌ Out'}
                {status === 'waiting' && '⏳ Waiting'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-green-200 mb-4">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-green-700 font-semibold mb-2">
              Player {currentPlayer}, enter a word:
            </label>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputWord}
                onChange={(e) => setInputWord(e.target.value.toLowerCase())}
                className="flex-1 p-4 border-2 border-green-300 rounded-lg text-xl focus:outline-none focus:border-green-500"
                placeholder={`Type a word starting with &quot;${selectedLetter}&quot;...`}
                disabled={gameOver || isListening}
              />
              {speechSupported && (
                <button
                  type="button"
                  onClick={isListening ? handleStopListening : handleStartListening}
                  className={`px-6 py-4 rounded-lg font-bold text-xl transition-all ${
                    isListening
                      ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                      : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                  disabled={gameOver}
                  title={isListening ? 'Stop listening' : 'Start microphone'}
                >
                  {isListening ? '🛑 Stop' : '🎤 Speak'}
                </button>
              )}
            </div>
              {speechSupported && (
              <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-semibold text-green-700 mb-1">
                  🎤 How to use microphone:
                </p>
                <ol className="text-xs text-green-600 list-decimal list-inside space-y-1">
                  <li>Click the <strong>🎤 Speak</strong> button</li>
                  <li>Wait for &quot;Listening...&quot; message</li>
                  <li>Speak your word clearly into your microphone</li>
                  <li>The word will appear in the text box automatically</li>
                  <li>Click &quot;Submit Word&quot; or speak again to change it</li>
                </ol>
                <p className="text-xs text-gray-500 mt-2">
                  💡 Make sure your browser has microphone permissions enabled!
                </p>
              </div>
            )}
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg text-xl transition-colors"
            disabled={gameOver || isListening}
          >
            {isListening ? 'Listening...' : 'Submit Word'}
          </button>
        </form>

        {message && (
          <div className={`mt-4 p-3 rounded-lg ${
            message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-green-200">
        <h3 className="text-green-700 font-bold mb-3">
          Used Words ({usedWords.length}):
        </h3>
        <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
          {usedWords.map((word, index) => (
            <span
              key={index}
              className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
            >
              {word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}


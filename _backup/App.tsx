import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SnakeBoard } from './components/SnakeBoard';
import { Dpad } from './components/Dpad';
import { Coordinate, Direction, GameStatus } from './types';
import { useInterval } from './utils/gameHooks';
import { getGameOverCommentary } from './services/geminiService';

// Constants
const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2; // ms decrease per food
const MIN_SPEED = 60;

const App: React.FC = () => {
  // --- State ---
  const [snake, setSnake] = useState<Coordinate[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Coordinate>({ x: 15, y: 10 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  // Track the *next* direction to prevent rapid double-key presses causing self-collision
  const directionBuffer = useRef<Direction>('RIGHT'); 
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [commentary, setCommentary] = useState<string>("");
  const [loadingCommentary, setLoadingCommentary] = useState(false);

  // --- Helpers ---
  const getRandomPosition = (): Coordinate => {
    return {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  };

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(getRandomPosition());
    setDirection('RIGHT');
    directionBuffer.current = 'RIGHT';
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setStatus(GameStatus.PLAYING);
    setCommentary("");
  };

  // --- Game Loop Logic ---
  const moveSnake = useCallback(() => {
    if (status !== GameStatus.PLAYING) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const currentDir = directionBuffer.current;
      const newHead = { ...head };

      switch (currentDir) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // 1. Check Wall Collision
      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        handleGameOver('WALL');
        return prevSnake;
      }

      // 2. Check Self Collision
      // We check if the new head hits any part of the body
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
         handleGameOver('SELF');
         return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // 3. Check Food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
            const newScore = s + 1;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
        });
        setSpeed(s => Math.max(MIN_SPEED, s - SPEED_INCREMENT));
        
        // Generate new food that isn't on snake
        let newFood = getRandomPosition();
        while (newSnake.some(s => s.x === newFood.x && s.y === newFood.y)) {
          newFood = getRandomPosition();
        }
        setFood(newFood);
        // Don't pop tail (snake grows)
      } else {
        newSnake.pop(); // Remove tail (move)
      }

      // Update actual state direction to match the processed buffer
      setDirection(currentDir);
      return newSnake;
    });
  }, [food, status, highScore]);

  const handleGameOver = async (cause: 'WALL' | 'SELF') => {
    setStatus(GameStatus.GAME_OVER);
    
    // Trigger AI commentary
    setLoadingCommentary(true);
    const comment = await getGameOverCommentary(score, cause);
    setCommentary(comment);
    setLoadingCommentary(false);
  };

  // --- Inputs ---
  const handleDirectionChange = (newDir: Direction) => {
    // Prevent reversing directly
    if (status !== GameStatus.PLAYING && status !== GameStatus.IDLE) return;
    
    // We check against the *current* state direction to prevent 180 turns,
    // but we update the *buffer* for the next tick.
    const currentDir = direction; // Use state, not buffer, to check validity against last rendered frame
    
    if (newDir === 'UP' && currentDir === 'DOWN') return;
    if (newDir === 'DOWN' && currentDir === 'UP') return;
    if (newDir === 'LEFT' && currentDir === 'RIGHT') return;
    if (newDir === 'RIGHT' && currentDir === 'LEFT') return;

    directionBuffer.current = newDir;
    
    // If IDLE, start game on first input
    if (status === GameStatus.IDLE) {
        setStatus(GameStatus.PLAYING);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': 
        case 'w':
        case 'W':
          handleDirectionChange('UP'); break;
        case 'ArrowDown': 
        case 's':
        case 'S':
          handleDirectionChange('DOWN'); break;
        case 'ArrowLeft': 
        case 'a':
        case 'A':
          handleDirectionChange('LEFT'); break;
        case 'ArrowRight': 
        case 'd':
        case 'D':
          handleDirectionChange('RIGHT'); break;
        case ' ': // Space to restart or start
        case 'Enter':
            if (status === GameStatus.GAME_OVER || status === GameStatus.IDLE) {
                resetGame();
            }
            break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, status]);

  // --- Interval ---
  useInterval(moveSnake, status === GameStatus.PLAYING ? speed : null);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 font-sans text-slate-100 relative overflow-hidden select-none">
      
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute top-10 left-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="z-10 w-full max-w-lg flex flex-col items-center gap-4 md:gap-6">
        
        {/* Header */}
        <div className="text-center w-full">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 tracking-tight mb-2 drop-shadow-sm filter">
            灵动贪吃蛇
          </h1>
          <div className="flex justify-between items-end px-6 py-3 bg-slate-800/60 backdrop-blur-md rounded-2xl border border-slate-700/50 shadow-xl w-full">
            <div className="flex flex-col items-start">
               <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">得分</span>
               <span className="text-3xl font-mono font-bold text-emerald-400 leading-none">{score}</span>
            </div>
            <div className="flex flex-col items-end">
               <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">最高分</span>
               <span className="text-3xl font-mono font-bold text-slate-300 leading-none">{highScore}</span>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="relative w-full">
            <SnakeBoard 
                snake={snake} 
                food={food} 
                gridSize={GRID_SIZE} 
                isGameOver={status === GameStatus.GAME_OVER}
                direction={direction}
            />
            
            {/* Overlays */}
            {status === GameStatus.IDLE && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 backdrop-blur-[2px] rounded-xl z-20">
                    <button 
                        onClick={resetGame}
                        className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all transform hover:scale-105 animate-bounce-slow"
                    >
                        开始游戏
                    </button>
                </div>
            )}
            
            {status === GameStatus.GAME_OVER && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/85 backdrop-blur-sm rounded-xl p-6 text-center z-20">
                    <h2 className="text-3xl font-bold text-rose-500 mb-4 drop-shadow-md">游戏结束</h2>
                    
                    {/* AI Commentary Section */}
                    <div className="min-h-[80px] flex items-center justify-center mb-6 w-full bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                        {loadingCommentary ? (
                            <div className="flex gap-2 items-center">
                                <span className="text-sm text-slate-400">AI 正在思考</span>
                                <div className="flex gap-1">
                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                                </div>
                            </div>
                        ) : (
                            <p className="text-emerald-100 italic text-lg font-medium leading-snug">"{commentary}"</p>
                        )}
                    </div>

                    <button 
                        onClick={resetGame}
                        className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold rounded-full shadow-lg transition-all transform hover:scale-105 active:scale-95"
                    >
                        再玩一次
                    </button>
                </div>
            )}
        </div>

        {/* Controls Hint / Mobile Controls */}
        <div className="w-full mt-2">
            <div className="hidden md:flex justify-center text-slate-500 text-sm gap-8 font-mono">
                <span className="flex items-center gap-2">
                  <span className="bg-slate-800/80 px-2 py-1 rounded border border-slate-700 shadow-sm">WASD</span>
                  <span className="text-slate-600">/</span>
                  <span className="bg-slate-800/80 px-2 py-1 rounded border border-slate-700 shadow-sm">⬆⬇⬅➡</span>
                  <span>移动</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="bg-slate-800/80 px-2 py-1 rounded border border-slate-700 shadow-sm">空格</span>
                  <span>重置</span>
                </span>
            </div>
            
            <div className="md:hidden">
                <Dpad onDirectionChange={handleDirectionChange} />
            </div>
        </div>
      </div>
      
      <footer className="absolute bottom-2 text-slate-600/50 text-[10px] md:text-xs text-center w-full pointer-events-none">
        Powered by React & Gemini AI
      </footer>
    </div>
  );
};

export default App;
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Zap, Trophy, MousePointer2, HelpCircle } from 'lucide-react';
import { generatePath, calculateDistances, type Point, type TileData } from './lib/game-logic';
import Tile from './components/Tile';

const GRID_SIZE = 7;

export default function App() {
  const [level, setLevel] = useState(1);
  const [path, setPath] = useState<Point[]>([]);
  const [grid, setGrid] = useState<TileData[][]>([]);
  const [currentPos, setCurrentPos] = useState<Point>({ x: 0, y: 0 });
  const [energy, setEnergy] = useState(100);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'gameover'>('playing');
  const [revealedCount, setRevealedCount] = useState(0);

  const initGame = useCallback((size: number) => {
    const newPath = generatePath(size, size);
    const distances = calculateDistances(size, size, newPath);
    
    const newGrid: TileData[][] = Array.from({ length: size }, (_, y) =>
      Array.from({ length: size }, (_, x) => ({
        x,
        y,
        isPath: newPath.some(p => p.x === x && p.y === y),
        distanceToPath: distances[y][x],
        isRevealed: (x === 0 && y === 0),
        isCurrent: (x === 0 && y === 0)
      }))
    );

    setPath(newPath);
    setGrid(newGrid);
    setCurrentPos({ x: 0, y: 0 });
    setGameState('playing');
    setEnergy(100);
    setRevealedCount(1);
  }, []);

  useEffect(() => {
    initGame(GRID_SIZE + Math.floor(level / 3));
  }, [level, initGame]);

  const handleTileClick = (x: number, y: number) => {
    if (gameState !== 'playing') return;

    // Only allow moves to adjacent tiles
    const dx = Math.abs(x - currentPos.x);
    const dy = Math.abs(y - currentPos.y);
    if ((dx + dy) !== 1) return;

    const targetTile = grid[y][x];
    const newGrid = [...grid.map(row => row.map(tile => ({ ...tile, isCurrent: false })))];
    
    if (targetTile.isPath) {
      // Correct Move
      newGrid[y][x] = { ...targetTile, isRevealed: true, isCurrent: true };
      setCurrentPos({ x, y });
      
      // Check Win
      if (x === grid[0].length - 1 && y === grid.length - 1) {
        setGameState('won');
      }
    } else {
      // Wrong Move
      newGrid[y][x] = { ...targetTile, isRevealed: true, isCurrent: false };
      newGrid[currentPos.y][currentPos.x].isCurrent = true;
      setEnergy(prev => Math.max(0, prev - 15));
      if (energy <= 15) setGameState('gameover');
    }

    setGrid(newGrid);
    setRevealedCount(prev => prev + 1);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 grid-bg font-sans">
      
      {/* Header Info */}
      <div className="w-full max-w-md mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white mb-1">
            Hidden Path <span className="text-indigo-500">Numbers</span>
          </h1>
          <p className="text-sm text-zinc-500 flex items-center gap-1">
            <HelpCircle size={14} /> Decode the distance to the path.
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-widest text-zinc-500 mb-1">Level</div>
          <div className="text-2xl font-display font-bold text-white">{level}</div>
        </div>
      </div>

      <div className="w-full max-w-md bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        {/* Energy Bar */}
        <div className="w-full h-1 bg-zinc-800 rounded-full mb-6 overflow-hidden">
          <motion.div 
            className="h-full bg-indigo-500"
            initial={{ width: '100%' }}
            animate={{ width: `${energy}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
          />
        </div>

        {/* Stats Row */}
        <div className="flex justify-between items-center mb-6 px-1">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase text-zinc-500 tracking-wider">Integrity</span>
              <span className={`text-sm font-bold ${energy < 30 ? 'text-rose-500' : 'text-zinc-200'}`}>{energy}%</span>
            </div>
            <div className="flex flex-col px-4 border-l border-zinc-800">
              <span className="text-[10px] uppercase text-zinc-500 tracking-wider">Steps</span>
              <span className="text-sm font-bold text-zinc-200">{revealedCount}</span>
            </div>
          </div>
          
          <button 
            onClick={() => initGame(grid.length)}
            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-white"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {/* The Grid */}
        <div 
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${grid[0]?.length || 0}, minmax(0, 1fr))` }}
        >
          {grid.map((row, y) => 
            row.map((tile, x) => (
              <Tile 
                key={`${x}-${y}`} 
                data={tile} 
                onClick={handleTileClick}
                isStart={x === 0 && y === 0}
                isEnd={x === grid[0].length - 1 && y === grid.length - 1}
              />
            ))
          )}
        </div>

        {/* Overlays */}
        <AnimatePresence>
          {gameState === 'won' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute inset-0 bg-zinc-950/90 flex flex-col items-center justify-center p-8 z-50 text-center"
            >
              <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mb-4">
                <Trophy className="text-indigo-400" size={32} />
              </div>
              <h2 className="text-2xl font-display font-bold text-white mb-2">Path Decoded</h2>
              <p className="text-zinc-400 mb-8">Your spatial reasoning was flawless. Ready for more complexity?</p>
              <button 
                onClick={() => setLevel(prev => prev + 1)}
                className="w-full bg-white text-zinc-950 font-bold py-3 rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
              >
                Next Level <Zap size={18} />
              </button>
            </motion.div>
          )}

          {gameState === 'gameover' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute inset-0 bg-zinc-950/90 flex flex-col items-center justify-center p-8 z-50 text-center"
            >
              <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mb-4">
                <AnimatePresence>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                    <RefreshCw className="text-rose-400" size={32} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <h2 className="text-2xl font-display font-bold text-white mb-2">Integrity Critical</h2>
              <p className="text-zinc-400 mb-8">The hidden path eluded your grasp. Try again to pattern-match the clues.</p>
              <button 
                onClick={() => initGame(grid.length)}
                className="w-full bg-zinc-800 text-white font-bold py-3 rounded-xl hover:bg-zinc-700 transition-colors"
                id="retry-btn"
              >
                Restart Level
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer / Instructions */}
      <div className="mt-8 max-w-md text-center text-zinc-500">
        <div className="flex gap-8 justify-center mb-6">
          <div className="flex flex-col items-center gap-1">
             <div className="w-8 h-8 rounded bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-mono text-zinc-400">2</div>
             <span className="text-[10px] uppercase tracking-widest">Off Path Clue</span>
          </div>
          <div className="flex flex-col items-center gap-1">
             <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full opacity-50" />
             </div>
             <span className="text-[10px] uppercase tracking-widest">Safe Path</span>
          </div>
        </div>
        <p className="text-xs leading-relaxed opacity-60">
          The number on a revealed tile tells you the <strong>Manhattan Distance</strong> (steps) to the nearest hidden safe tile. Use logical elimination to trace the route.
        </p>
      </div>
    </div>
  );
}

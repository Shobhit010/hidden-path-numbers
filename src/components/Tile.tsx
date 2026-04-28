import React from 'react';
import { motion } from "motion/react";
import { type TileData } from "../lib/game-logic";

interface TileProps {
  data: TileData;
  onClick: (x: number, y: number) => void;
  isStart: boolean;
  isEnd: boolean;
}

const Tile: React.FC<TileProps> = ({ data, onClick, isStart, isEnd }) => {
  const { isPath, distanceToPath, isRevealed, isCurrent } = data;

  // Visual states
  // Hidden: Zinc-800
  // Path Revealed: Indigo-500
  // Non-Path Revealed: Zinc-700 with distance text
  // Current: White border

  return (
    <motion.button
      whileHover={{ scale: isRevealed ? 1 : 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick(data.x, data.y)}
      className={`
        relative w-full aspect-square rounded-md flex items-center justify-center
        transition-colors duration-300 cursor-pointer text-lg font-bold
        ${isCurrent ? 'ring-2 ring-white z-10' : ''}
        ${!isRevealed ? 'bg-zinc-800 hover:bg-zinc-700' : isPath ? 'bg-indigo-600 text-white' : 'bg-zinc-900 border border-zinc-800 text-zinc-500'}
      `}
      id={`tile-${data.x}-${data.y}`}
    >
      {isRevealed && !isPath && (
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="font-mono"
        >
          {distanceToPath}
        </motion.span>
      )}

      {isRevealed && isPath && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-2 h-2 bg-indigo-200 rounded-full"
        />
      )}

      {isStart && !isRevealed && (
        <span className="text-[10px] uppercase tracking-tighter opacity-50 absolute bottom-1">Start</span>
      )}
      {isEnd && (
        <span className="text-[10px] uppercase tracking-tighter opacity-50 absolute bottom-1">Goal</span>
      )}
    </motion.button>
  );
};

export default Tile;

import React, { useMemo } from 'react';
import { Coordinate, Direction } from '../types';

interface SnakeBoardProps {
  snake: Coordinate[];
  food: Coordinate;
  gridSize: number;
  isGameOver: boolean;
  direction?: Direction;
}

export const SnakeBoard: React.FC<SnakeBoardProps> = ({ snake, food, gridSize, isGameOver, direction = 'RIGHT' }) => {
  
  // Create grid cells only once per grid size change
  const gridCells = useMemo(() => {
    return Array.from({ length: gridSize * gridSize });
  }, [gridSize]);

  // Helper to determine cell status
  const getCellContent = (index: number) => {
    const x = index % gridSize;
    const y = Math.floor(index / gridSize);
    
    // Check if food
    if (x === food.x && y === food.y) {
      return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="w-[70%] h-[70%] bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.6)] rounded-full animate-pulse" />
        </div>
      );
    }

    // Check if snake
    const snakeIndex = snake.findIndex(s => s.x === x && s.y === y);
    if (snakeIndex !== -1) {
      const isHead = snakeIndex === 0;
      
      if (isHead) {
        // Head with eyes based on direction
        const eyeBaseClass = "absolute bg-slate-900 w-[15%] h-[15%] rounded-full";
        let eyes = null;
        
        // Position eyes relative to direction
        switch(direction) {
            case 'UP':
                eyes = <><div className={`${eyeBaseClass} top-[20%] left-[20%]`}/><div className={`${eyeBaseClass} top-[20%] right-[20%]`}/></>;
                break;
            case 'DOWN':
                eyes = <><div className={`${eyeBaseClass} bottom-[20%] left-[20%]`}/><div className={`${eyeBaseClass} bottom-[20%] right-[20%]`}/></>;
                break;
            case 'LEFT':
                eyes = <><div className={`${eyeBaseClass} top-[20%] left-[20%]`}/><div className={`${eyeBaseClass} bottom-[20%] left-[20%]`}/></>;
                break;
            case 'RIGHT':
                eyes = <><div className={`${eyeBaseClass} top-[20%] right-[20%]`}/><div className={`${eyeBaseClass} bottom-[20%] right-[20%]`}/></>;
                break;
        }

        return (
          <div className={`w-full h-full relative ${isGameOver ? 'bg-slate-500' : 'bg-emerald-400'} rounded-sm z-10 shadow-[0_0_15px_rgba(52,211,153,0.5)] transform scale-105 transition-transform`}>
             {!isGameOver && eyes}
          </div>
        );
      }
      
      // Body
      return (
          <div className={`w-full h-full ${isGameOver ? 'bg-slate-700' : 'bg-emerald-600/90'} rounded-[1px] transform scale-[0.92]`} />
      );
    }

    // Empty cell
    return <div className="w-full h-full bg-slate-800/20 border border-slate-800/40 rounded-[1px]" />;
  };

  return (
    <div 
      className="grid gap-0 bg-slate-900/80 backdrop-blur rounded-xl overflow-hidden shadow-2xl border-4 border-slate-700/50"
      style={{
        gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
        aspectRatio: '1/1',
        width: '100%',
        maxWidth: '500px',
      }}
    >
      {gridCells.map((_, i) => (
        <div key={i} className="w-full h-full">
            {getCellContent(i)}
        </div>
      ))}
    </div>
  );
};
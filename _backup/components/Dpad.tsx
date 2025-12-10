import React from 'react';
import { Direction } from '../types';

interface DpadProps {
  onDirectionChange: (dir: Direction) => void;
}

export const Dpad: React.FC<DpadProps> = ({ onDirectionChange }) => {
  // Common button style
  const btnClass = "w-16 h-16 bg-slate-800/60 active:bg-emerald-500/80 backdrop-blur-md rounded-2xl shadow-[0_4px_0_0_rgba(30,41,59,0.8)] active:shadow-none active:translate-y-1 border border-slate-600/50 flex items-center justify-center text-3xl select-none touch-manipulation transition-all duration-75 text-emerald-400 active:text-white";

  return (
    <div className="grid grid-cols-3 gap-3 p-2 max-w-[240px] mx-auto select-none touch-none">
      <div className="col-start-2">
        <button 
          className={btnClass}
          onPointerDown={(e) => { e.preventDefault(); onDirectionChange('UP'); }}
          aria-label="Up"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
        </button>
      </div>
      <div className="col-start-1 row-start-2">
        <button 
          className={btnClass}
          onPointerDown={(e) => { e.preventDefault(); onDirectionChange('LEFT'); }}
          aria-label="Left"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
      </div>
      <div className="col-start-2 row-start-2 flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-slate-800/30 border border-slate-700/30 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-emerald-500/50"></div>
        </div>
      </div>
      <div className="col-start-3 row-start-2">
        <button 
          className={btnClass}
          onPointerDown={(e) => { e.preventDefault(); onDirectionChange('RIGHT'); }}
          aria-label="Right"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
      <div className="col-start-2 row-start-3">
        <button 
          className={btnClass}
          onPointerDown={(e) => { e.preventDefault(); onDirectionChange('DOWN'); }}
          aria-label="Down"
        >
           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </button>
      </div>
    </div>
  );
};
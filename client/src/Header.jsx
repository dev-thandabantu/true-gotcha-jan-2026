import React from 'react';
import { useLocation } from 'react-router-dom';

const phaseMap = {
  '/': 'Lobby',
  '/private': 'Private Chat',
  '/arena': 'Debate Arena',
};

const sideMap = {
  A: 'Brighton (Rep A)',
  B: 'Nick (Rep B)',
};

export default function Header() {
  const location = useLocation();
  const phase = phaseMap[location.pathname] || '';
  const side = localStorage.getItem('playerSide');

  return (
    <header className="w-full bg-indigo-700 text-white py-4 px-6 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-3">
        <span className="text-2xl font-extrabold tracking-tight">True Gotcha</span>
        <span className="ml-4 px-3 py-1 rounded-full bg-indigo-900 text-xs font-semibold uppercase tracking-wider">
          {phase}
        </span>
      </div>
      {side && (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Your Side:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${side === 'A' ? 'bg-indigo-500' : 'bg-orange-400'}`}>{sideMap[side]}</span>
        </div>
      )}
    </header>
  );
}

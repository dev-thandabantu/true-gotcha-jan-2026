
import DebateChat from './DebateChat';
import PrivateChat from './PrivateChat';
import { useState } from 'react';

export default function ArenaWithPrivateChat() {
  const [currentTurn, setCurrentTurn] = useState('A');
  const side = localStorage.getItem('playerSide');
  const isMyTurn = side === currentTurn;
  return (
    <div className="flex flex-col md:flex-row gap-6 w-full max-w-6xl mx-auto mt-8 px-2">
      <div className="flex-1 min-w-[320px]">
        <DebateChat onTurnChange={setCurrentTurn} />
      </div>
      <div className="w-full md:w-[380px]">
        <PrivateChat embedded disabled={!isMyTurn} />
        {!isMyTurn && (
          <div className="text-center text-gray-500 mt-2 text-sm">Waiting for your turn...</div>
        )}
      </div>
    </div>
  );
}

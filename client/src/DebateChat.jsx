

import { useEffect, useState } from 'react';
import RoleAvatar from './RoleAvatar';

export default function DebateChat({ onTurnChange }) {
  const [arena, setArena] = useState([]); // messages
  const [players, setPlayers] = useState({});
  const [scores, setScores] = useState({});
  const [motion, setMotion] = useState(null);
  const [currentTurn, setCurrentTurn] = useState('A');
  const [connectionError, setConnectionError] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  // Improved turn logic: find the last player message and alternate
  useEffect(() => {
    if (arena.length > 0) {
      // Find the last message from a player (not moderator)
      const lastPlayerMessage = arena
        .slice()
        .reverse()
        .find(msg => msg.role === 'A' || msg.role === 'B');
      
      if (lastPlayerMessage) {
        // If last player was A, now B's turn; if B, now A's turn
        const next = lastPlayerMessage.role === 'A' ? 'B' : 'A';
        setCurrentTurn(next);
        if (onTurnChange) onTurnChange(next);
      } else {
        // No player messages yet, start with A
        setCurrentTurn('A');
        if (onTurnChange) onTurnChange('A');
      }
    } else {
      // No messages at all, start with A
      setCurrentTurn('A');
      if (onTurnChange) onTurnChange('A');
    }
  }, [arena, onTurnChange]);

  useEffect(() => {
    let mounted = true;
    let interval;
    
    const fetchState = async () => {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (mounted) {
          setArena(data.messages || []);
          setPlayers(data.players || {});
          setScores(data.scores || {});
          setMotion(data.motion);
          setConnectionError(false);
          setErrorCount(0);
        }
      } catch (error) {
        console.error('Failed to fetch debate state:', error);
        if (mounted) {
          setErrorCount(prev => prev + 1);
          if (errorCount >= 3) {
            setConnectionError(true);
          }
        }
      }
    };
    
    fetchState();
    interval = setInterval(fetchState, 3000); // Reduced frequency
    
    return () => { 
      mounted = false; 
      if (interval) clearInterval(interval); 
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100 flex flex-col items-center">
      <div className="max-w-2xl w-full my-10 px-6 py-8 bg-white rounded-xl shadow-xl">
        <h2 className="text-indigo-900 font-bold text-2xl mb-3">Debate Arena</h2>
        
        {/* Connection error */}
        {connectionError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">
              ⚠️ Connection issues detected. Some updates may be delayed.
            </p>
          </div>
        )}
        
        {/* Show debate topic if available */}
        {motion && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm font-semibold text-blue-900 mb-1">Topic:</p>
            <p className="text-blue-800">{motion}</p>
          </div>
        )}
        
        <div className="mb-2 flex items-center justify-center gap-4">
          <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 font-semibold text-sm">
            {currentTurn === 'A' ? (players.A || 'A') : (players.B || 'B')}'s Turn
          </span>
        </div>
        <div className="mb-5 text-base text-gray-700 flex items-center justify-center gap-4">
          <b>{players.A || 'A'} <span className="text-indigo-500">(Score: {scores.A ?? 0}, Respect: {scores.respectA ?? 0})</span></b>
          <span className="mx-4 text-gray-400">vs.</span>
          <b>{players.B || 'B'} <span className="text-orange-400">(Score: {scores.B ?? 0}, Respect: {scores.respectB ?? 0})</span></b>
        </div>
        <div className="min-h-[240px] border border-indigo-100 rounded-lg p-5 bg-slate-50 shadow-md">
          {arena.length === 0 && <div className="text-gray-400 text-center">No arguments yet.</div>}
          {arena.map((msg, i) => {
            let role = msg.role === 'A' ? 'rep' : msg.role === 'B' ? 'rep' : 'moderator';
            let avatarRole = role;
            let name = msg.role === 'A' ? players.A : msg.role === 'B' ? players.B : 'Moderator';
            let bubbleColor = msg.role === 'A'
              ? 'bg-indigo-100 text-indigo-900'
              : msg.role === 'B'
                ? 'bg-orange-100 text-orange-900'
                : 'bg-green-100 text-green-900';
            if (msg.gotcha) bubbleColor += ' border-2 border-red-500 animate-pulse';
            return (
              <div key={i} className={`flex items-start gap-2 my-4 ${msg.role === 'A' ? 'justify-start' : msg.role === 'B' ? 'justify-end' : 'justify-center'}`}>
                <RoleAvatar role={avatarRole} size={32} />
                <div className={`px-4 py-2 rounded-lg max-w-[70%] text-base shadow-sm border font-medium ${bubbleColor}`}>
                  <span className="font-bold mr-1">{name}:</span> {msg.content}
                  {msg.gotcha && (
                    <span className="text-red-600 ml-2 font-semibold" title="Gotcha!">⚡ Gotcha! {msg.evidence && <span>({msg.evidence})</span>}</span>
                  )}
                  {msg.scoreDelta ? (
                    <span className="text-blue-900 ml-2">Score: {msg.scoreDelta > 0 ? '+' : ''}{msg.scoreDelta}</span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

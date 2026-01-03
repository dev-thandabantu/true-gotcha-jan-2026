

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
  const [gotchaAnimation, setGotchaAnimation] = useState(null);
  const [scoreAnimation, setScoreAnimation] = useState({});
  const [streaks, setStreaks] = useState({ A: 0, B: 0 });
  const [vulnerabilityMeter, setVulnerabilityMeter] = useState({ A: 0, B: 0 });
  const [turnTimer, setTurnTimer] = useState(0);
  const [showPressure, setShowPressure] = useState(false);

  useEffect(() => {
    if (arena.length > 0) {
      const lastPlayerMessage = arena
        .slice()
        .reverse()
        .find(msg => msg.role === 'A' || msg.role === 'B');

      if (lastPlayerMessage) {
        const next = lastPlayerMessage.role === 'A' ? 'B' : 'A';
        setCurrentTurn(next);
        if (onTurnChange) onTurnChange(next);

        setTurnTimer(120);
        setShowPressure(false);
      } else {
        setCurrentTurn('A');
        if (onTurnChange) onTurnChange('A');
      }
    } else {
      setCurrentTurn('A');
      if (onTurnChange) onTurnChange('A');
    }
  }, [arena, onTurnChange]);

  useEffect(() => {
    if (turnTimer > 0) {
      const interval = setInterval(() => {
        setTurnTimer(prev => {
          if (prev <= 30 && prev > 0) setShowPressure(true);
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [turnTimer]);

  useEffect(() => {
    let mounted = true;
    let interval;

    const fetchState = async () => {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (mounted) {
          const newMessages = data.messages || [];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.role === 'moderator' && lastMessage.gotcha) {
            setGotchaAnimation({
              show: true,
              message: lastMessage.content
            });
            setTimeout(() => setGotchaAnimation(null), 4000);

            const prevPlayerMessage = newMessages
              .slice(0, -1)
              .reverse()
              .find(msg => msg.role === 'A' || msg.role === 'B');
            if (prevPlayerMessage) {
              setStreaks(prev => ({
                ...prev,
                [prevPlayerMessage.role]: 0,
                [prevPlayerMessage.role === 'A' ? 'B' : 'A']: prev[prevPlayerMessage.role === 'A' ? 'B' : 'A'] + 1
              }));
            }
          } else if (lastMessage && (lastMessage.role === 'A' || lastMessage.role === 'B')) {
            setStreaks(prev => ({
              ...prev,
              [lastMessage.role]: prev[lastMessage.role] + 1
            }));
          }

          const newScores = data.scores || {};
          if (JSON.stringify(scores) !== JSON.stringify(newScores)) {
            Object.keys(newScores).forEach(player => {
              if (scores[player] !== undefined && scores[player] !== newScores[player]) {
                const change = newScores[player] - scores[player];
                if (change !== 0) {
                  setScoreAnimation(prev => ({
                    ...prev,
                    [player]: { change, show: true }
                  }));
                  setTimeout(() => {
                    setScoreAnimation(prev => ({
                      ...prev,
                      [player]: { ...prev[player], show: false }
                    }));
                  }, 2000);
                }
              }
            });
          }

          setArena(newMessages);
          setPlayers(data.players || {});
          setScores(newScores);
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
    interval = setInterval(fetchState, 3000);

    return () => {
      mounted = false;
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Gotcha Celebration Animation */}
      {gotchaAnimation && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 to-red-500 animate-pulse drop-shadow-[0_0_50px_rgba(239,68,68,0.8)] mb-8 transform scale-150">
            GOTCHA!
          </div>
          <div className="max-w-2xl text-center glass-panel p-8 rounded-2xl border-2 border-red-500 animate-bounce">
            <p className="text-2xl text-white font-bold">{gotchaAnimation.message}</p>
          </div>
        </div>
      )}

      <div className="flex-1 glass-panel rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col relative bg-black/20">

        {/* Header / Scoreboard */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-4 border-b border-white/10 relative">

          {/* Topic */}
          {motion && (
            <div className="mb-6 text-center relative z-10">
              <span className="text-[10px] font-bold text-yellow-500 tracking-[0.3em] uppercase mb-1 block">Current Motion</span>
              <h2 className="text-lg md:text-xl font-medium text-white px-4 leading-tight">"{motion}"</h2>
            </div>
          )}

          {/* Scores */}
          <div className="flex items-center justify-between px-4 md:px-12 relative z-10">
            {/* Player A */}
            <div className={`flex flex-col items-center transition-all duration-500 ${currentTurn === 'A' ? 'scale-110 opacity-100' : 'opacity-70 scale-95'}`}>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-3xl shadow-lg shadow-blue-500/30 border border-blue-400">
                  🛡️
                </div>
                {scoreAnimation.A?.show && (
                  <div className={`absolute -top-8 left-1/2 transform -translate-x-1/2 text-xl font-black animate-bounce ${scoreAnimation.A.change > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {scoreAnimation.A.change > 0 ? '+' : ''}{scoreAnimation.A.change}
                  </div>
                )}
              </div>
              <div className="mt-2 text-center">
                <div className="text-blue-400 font-bold text-sm tracking-wider">{players.A || 'Brighton'}</div>
                <div className="text-3xl font-black text-white">{scores.A ?? 0}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">
                  Respect: <span className="text-white">{scores.respectA ?? 0}</span>
                </div>
              </div>
            </div>

            {/* VS */}
            <div className="flex flex-col items-center">
              <div className="text-2xl font-black text-white/10 italic">VS</div>
              {turnTimer > 0 && (
                <div className={`mt-2 px-3 py-1 rounded border ${showPressure ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-gray-800/50 border-gray-700 text-gray-400'} text-xs font-mono tabular-nums`}>
                  {Math.floor(turnTimer / 60)}:{(turnTimer % 60).toString().padStart(2, '0')}
                </div>
              )}
            </div>

            {/* Player B */}
            <div className={`flex flex-col items-center transition-all duration-500 ${currentTurn === 'B' ? 'scale-110 opacity-100' : 'opacity-70 scale-95'}`}>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-red-600 flex items-center justify-center text-3xl shadow-lg shadow-red-500/30 border border-red-400">
                  ⚔️
                </div>
                {scoreAnimation.B?.show && (
                  <div className={`absolute -top-8 left-1/2 transform -translate-x-1/2 text-xl font-black animate-bounce ${scoreAnimation.B.change > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {scoreAnimation.B.change > 0 ? '+' : ''}{scoreAnimation.B.change}
                  </div>
                )}
              </div>
              <div className="mt-2 text-center">
                <div className="text-red-400 font-bold text-sm tracking-wider">{players.B || 'Nick'}</div>
                <div className="text-3xl font-black text-white">{scores.B ?? 0}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">
                  Respect: <span className="text-white">{scores.respectB ?? 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth">
          {arena.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-gray-500/50">
              <span className="text-6xl mb-4 opacity-20">⚖️</span>
              <p className="font-bold tracking-widest uppercase text-sm">Arena Empty</p>
              <p className="text-xs">Waiting for the first argument...</p>
            </div>
          )}

          {arena.map((msg, i) => {
            const isMod = msg.role === 'moderator' || msg.role === 'Moderator';
            const isA = msg.role === 'A';
            const isB = msg.role === 'B';

            if (isMod) {
              return (
                <div key={i} className="flex justify-center my-8 animate-in bg-yellow-500/5 rounded-xl p-4 border border-yellow-500/20 max-w-2xl mx-auto">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <span className="bg-yellow-500/20 text-yellow-500 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider border border-yellow-500/30">Official Ruling</span>
                    </div>
                    <p className="text-yellow-100 font-medium italic">"{msg.content}"</p>
                    {msg.gotcha && <div className="mt-2 text-red-400 font-black text-xs uppercase tracking-widest">⚠️ Violation Detected</div>}
                  </div>
                </div>
              );
            }

            return (
              <div key={i} className={`flex gap-4 ${isA ? 'flex-row' : 'flex-row-reverse'} animate-in slide-in-from-bottom-2 duration-500`}>
                {/* Avatar Column */}
                <div className="flex-shrink-0 flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm shadow-lg ${isA ? 'bg-blue-600' : 'bg-red-600'}`}>
                    {isA ? '🛡️' : '⚔️'}
                  </div>
                </div>

                {/* Message Bubble */}
                <div className={`max-w-[80%] md:max-w-[70%] rounded-2xl p-4 md:p-5 shadow-lg relative group ${isA
                    ? 'bg-blue-900/20 border border-blue-500/30 rounded-tl-none'
                    : 'bg-red-900/20 border border-red-500/30 rounded-tr-none'
                  }`}>
                  {/* Name Label */}
                  <div className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${isA ? 'text-blue-400' : 'text-red-400'}`}>
                    {isA ? players.A : players.B}
                  </div>

                  <p className="text-gray-100 leading-relaxed text-sm md:text-base">
                    {msg.content}
                  </p>

                  {/* Tags/badges if Gotcha */}
                  {msg.gotcha && (
                    <div className="absolute -top-3 -right-3 bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg shadow-red-600/40 animate-pulse border border-red-400 flex items-center gap-1">
                      <span>⚡ GOTCHA!</span>
                    </div>
                  )}

                  {msg.scoreDelta ? (
                    <div className={`absolute -bottom-3 ${isA ? 'left-4' : 'right-4'} px-2 py-0.5 rounded text-[10px] font-bold border ${msg.scoreDelta > 0 ? 'bg-green-500/20 border-green-500/50 text-green-400' : 'bg-red-500/20 border-red-500/50 text-red-400'}`}>
                      {msg.scoreDelta > 0 ? '+' : ''}{msg.scoreDelta} PTS
                    </div>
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

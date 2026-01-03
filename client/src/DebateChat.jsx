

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
  const [showGotchaChallenge, setShowGotchaChallenge] = useState(false);
  const [vulnerabilityMeter, setVulnerabilityMeter] = useState({ A: 0, B: 0 });
  const [turnTimer, setTurnTimer] = useState(0);
  const [showPressure, setShowPressure] = useState(false);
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
        
        // Start pressure timer
        setTurnTimer(120); // 2 minutes to respond
        setShowPressure(false);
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
  
  // Timer countdown effect
  useEffect(() => {
    if (turnTimer > 0) {
      const interval = setInterval(() => {
        setTurnTimer(prev => {
          if (prev <= 30 && prev > 0) setShowPressure(true); // Show pressure in last 30 seconds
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
          // Check for new gotchas to trigger animations and update streaks
          const newMessages = data.messages || [];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.role === 'moderator' && lastMessage.gotcha) {
            setGotchaAnimation({
              show: true,
              message: lastMessage.content
            });
            setTimeout(() => setGotchaAnimation(null), 3000);
            
            // Find who got the gotcha against them and reset their streak
            const prevPlayerMessage = newMessages
              .slice(0, -1)
              .reverse()
              .find(msg => msg.role === 'A' || msg.role === 'B');
            if (prevPlayerMessage) {
              setStreaks(prev => ({
                ...prev,
                [prevPlayerMessage.role]: 0, // Reset streak for gotcha victim
                [prevPlayerMessage.role === 'A' ? 'B' : 'A']: prev[prevPlayerMessage.role === 'A' ? 'B' : 'A'] + 1 // Increase opponent's streak
              }));
            }
          } else if (lastMessage && (lastMessage.role === 'A' || lastMessage.role === 'B')) {
            // Regular argument without gotcha, continue streak
            setStreaks(prev => ({
              ...prev,
              [lastMessage.role]: prev[lastMessage.role] + 1
            }));
          }
          
          // Check for score changes to trigger animations
          const newScores = data.scores || {};
          if (JSON.stringify(scores) !== JSON.stringify(newScores)) {
            // Animate score changes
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
    interval = setInterval(fetchState, 3000); // Reduced frequency
    
    return () => { 
      mounted = false; 
      if (interval) clearInterval(interval); 
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-purple-900 to-indigo-900 flex flex-col items-center relative overflow-hidden">
      {/* Gotcha Celebration Animation */}
      {gotchaAnimation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="text-6xl font-black text-yellow-400 animate-pulse drop-shadow-2xl">
            🔥 GOTCHA! 🔥
          </div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                          w-96 h-96 bg-yellow-400 rounded-full opacity-20 animate-ping"></div>
        </div>
      )}
      
      <div className="max-w-2xl w-full my-10 px-6 py-8 bg-black/80 border-2 border-red-500 rounded-xl shadow-2xl backdrop-blur-sm">
        <h2 className="text-red-400 font-bold text-3xl mb-3 text-center tracking-wider">
          GOTCHA ARENA
        </h2>
        
        {/* Connection error */}
        {connectionError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">
              ⚠️ Connection issues detected. Some updates may be delayed.
            </p>
          </div>
        )}
        
        {/* Show debate topic with competitive styling */}
        {motion && (
          <div className="mb-6 p-4 bg-gradient-to-r from-purple-900 to-red-900 border-2 border-yellow-400 rounded-lg">
            <p className="text-yellow-400 font-bold text-sm mb-2 text-center">BATTLE TOPIC</p>
            <p className="text-white font-semibold text-center text-lg">{motion}</p>
          </div>
        )}
        
        {/* COMPETITIVE SCOREBOARD */}
        <div className="mb-6 bg-gradient-to-r from-red-800 to-purple-800 p-4 rounded-lg border border-yellow-400">
          <div className="text-center mb-3">
            <span className={`px-4 py-2 rounded-full font-bold text-lg ${
              currentTurn === 'A' 
                ? 'bg-blue-600 text-white animate-pulse' 
                : 'bg-red-600 text-white animate-pulse'
            }`}>
              {currentTurn === 'A' ? (players.A || 'A') : (players.B || 'B')}'S TURN TO ATTACK!
            </span>
            
            {/* PRESSURE TIMER */}
            {turnTimer > 0 && (
              <div className={`mt-2 text-center ${showPressure ? 'animate-pulse' : ''}`}>
                <div className={`text-sm font-bold ${
                  turnTimer <= 30 ? 'text-red-400' : turnTimer <= 60 ? 'text-yellow-400' : 'text-green-400'
                }`}>
                  TIME REMAINING: {Math.floor(turnTimer / 60)}:{(turnTimer % 60).toString().padStart(2, '0')}
                </div>
                {showPressure && (
                  <div className="text-red-400 text-xs font-bold animate-bounce">
                    PRESSURE IS ON! RESPOND NOW!
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            {/* Player A Score */}
            <div className="text-center relative">
              <div className="text-blue-400 font-bold text-xl">{players.A || 'A'}</div>
              <div className="text-3xl font-black text-white relative">
                {scores.A ?? 0}
                {scoreAnimation.A?.show && (
                  <div className={`absolute -top-8 left-1/2 transform -translate-x-1/2 text-lg font-bold animate-bounce ${
                    scoreAnimation.A.change > 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {scoreAnimation.A.change > 0 ? '+' : ''}{scoreAnimation.A.change}
                  </div>
                )}
              </div>
              <div className="text-blue-300 text-sm">RESPECT: {scores.respectA ?? 0}</div>
              <div className={`text-xs font-bold ${streaks.A >= 3 ? 'text-yellow-400 animate-pulse' : 'text-blue-400'}`}>
                STREAK: {streaks.A}
              </div>
              <div className="mt-1">
                <div className={`text-xs ${vulnerabilityMeter.A > 3 ? 'text-red-400 animate-pulse' : 'text-gray-400'}`}>
                  VULNERABILITY: {vulnerabilityMeter.A > 3 ? 'HIGH RISK!' : 'STABLE'}
                </div>
              </div>
            </div>
            
            {/* VS Divider */}
            <div className="text-yellow-400 font-black text-2xl animate-pulse">VS</div>
            
            {/* Player B Score */}
            <div className="text-center relative">
              <div className="text-red-400 font-bold text-xl">{players.B || 'B'}</div>
              <div className="text-3xl font-black text-white relative">
                {scores.B ?? 0}
                {scoreAnimation.B?.show && (
                  <div className={`absolute -top-8 left-1/2 transform -translate-x-1/2 text-lg font-bold animate-bounce ${
                    scoreAnimation.B.change > 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {scoreAnimation.B.change > 0 ? '+' : ''}{scoreAnimation.B.change}
                  </div>
                )}
              </div>
              <div className="text-red-300 text-sm">RESPECT: {scores.respectB ?? 0}</div>
              <div className={`text-xs font-bold ${streaks.B >= 3 ? 'text-yellow-400 animate-pulse' : 'text-red-400'}`}>
                STREAK: {streaks.B}
              </div>
              <div className="mt-1">
                <div className={`text-xs ${vulnerabilityMeter.B > 3 ? 'text-red-400 animate-pulse' : 'text-gray-400'}`}>
                  VULNERABILITY: {vulnerabilityMeter.B > 3 ? 'HIGH RISK!' : 'STABLE'}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="min-h-[240px] border-2 border-yellow-400 rounded-lg p-5 bg-black/60 backdrop-blur-sm shadow-2xl">
          {arena.length === 0 && <div className="text-yellow-400 text-center font-bold">WAITING FOR FIRST STRIKE...</div>}
          {arena.map((msg, i) => {
            let role = msg.role === 'A' ? 'rep' : msg.role === 'B' ? 'rep' : 'moderator';
            let avatarRole = role;
            let name = msg.role === 'A' ? players.A : msg.role === 'B' ? players.B : 'Moderator';
            let bubbleColor = msg.role === 'A'
              ? 'bg-blue-900/80 text-blue-100 border border-blue-400'
              : msg.role === 'B'
                ? 'bg-red-900/80 text-red-100 border border-red-400'
                : 'bg-yellow-900/80 text-yellow-100 border border-yellow-400';
            if (msg.gotcha) bubbleColor += ' border-4 border-yellow-400 animate-pulse shadow-lg shadow-yellow-400/50';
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

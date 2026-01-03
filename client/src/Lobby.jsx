
import { useNavigate } from 'react-router-dom';
import { usePlayerSide, useApi } from './hooks';
import { useState, useEffect } from 'react';

const DEBATE_TOPICS = [
  "Social media does more harm than good to society",
  "Artificial intelligence will create more jobs than it eliminates",
  "Climate change should be addressed primarily through individual action rather than government regulation",
  "Universal Basic Income would benefit society more than traditional welfare systems",
  "Space exploration funding should be redirected to solving Earth's problems",
  "Remote work is better for productivity than office work",
  "Cryptocurrency will replace traditional banking within 20 years",
  "Video games cause more positive effects than negative effects on young people"
];

export default function Lobby() {
  const navigate = useNavigate();
  const [side, setSide] = usePlayerSide();
  const [selectedTopic, setSelectedTopic] = useState('');
  const [showTopicSelection, setShowTopicSelection] = useState(false);
  const [chosenSide, setChosenSide] = useState(null);
  const { makeRequest, loading: settingTopic, error: topicError } = useApi();
  const [serverMotion, setServerMotion] = useState(null);
  const [checkingServer, setCheckingServer] = useState(true);

  // Check server state when component loads
  useEffect(() => {
    const checkServerState = async () => {
      try {
        const response = await fetch('/api/state');
        if (response.ok) {
          const data = await response.json();
          setServerMotion(data.motion);
          
          if (side && !localStorage.getItem('debateTopic') && data.motion) {
            localStorage.setItem('debateTopic', data.motion);
          }
        }
      } catch (error) {
        console.error('Failed to check server state:', error);
      } finally {
        setCheckingServer(false);
      }
    };
    
    checkServerState();
    
    let interval;
    if (side && !localStorage.getItem('debateTopic')) {
      interval = setInterval(checkServerState, 3000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [side]);

  const handlePick = (newSide) => {
    setChosenSide(newSide);
    setShowTopicSelection(true);
  };

  const handleStartDebate = async () => {
    if (selectedTopic && chosenSide) {
      try {
        await makeRequest('/api/set-topic', {
          method: 'POST',
          body: JSON.stringify({ topic: selectedTopic }),
          retries: 2,
          retryDelay: 1000
        });
        
        setSide(chosenSide);
        localStorage.setItem('debateTopic', selectedTopic);
        navigate('/arena');
      } catch (error) {
        console.error('Failed to set debate topic:', error);
      }
    }
  };
  
  const hasExistingSession = side && (localStorage.getItem('debateTopic') || serverMotion);

  if (checkingServer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="glass-panel rounded-2xl p-12 flex flex-col items-center animate-pulse">
          <h1 className="font-extrabold text-3xl mb-4 text-gradient-gold">Loading Arena...</h1>
          <p className="text-gray-400">Calibrating Gotcha Sensors...</p>
        </div>
      </div>
    );
  }

  if (hasExistingSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="glass-panel rounded-2xl shadow-2xl p-10 max-w-md w-full flex flex-col items-center border-t-4 border-t-yellow-500">
          <h1 className="font-black text-4xl mb-2 text-white tracking-tight">WELCOME BACK</h1>
          <div className="h-1 w-20 bg-gradient-to-r from-transparent via-yellow-500 to-transparent mb-6"></div>
          
          <p className="text-gray-300 mb-2 uppercase tracking-widest text-xs">You are fighting as</p>
          <div className={`px-8 py-4 rounded-xl font-black text-xl mb-8 w-full text-center transform transition-all hover:scale-105 shadow-lg ${side === 'A' ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white' : 'bg-gradient-to-r from-red-600 to-red-800 text-white'}`}>
            {side === 'A' ? 'BRIGHTON (REP A)' : 'NICK (REP B)'}
          </div>
          
          <div className="mb-8 p-4 bg-black/40 rounded-lg w-full border border-white/10">
            <p className="text-xs font-bold text-gray-400 mb-2 uppercase">Current Objective</p>
            <p className="text-white font-medium leading-relaxed italic">"{serverMotion || localStorage.getItem('debateTopic')}"</p>
          </div>
          
          <button
            className="w-full mb-3 py-4 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-lg shadow-lg hover:shadow-green-500/30 hover:scale-[1.02] active:scale-95"
            onClick={() => navigate('/arena')}
          >
            ENTER ARENA
          </button>
          
          <button
            className="w-full py-3 rounded-xl bg-white/5 text-gray-400 font-semibold hover:bg-white/10 hover:text-white transition-colors text-sm"
            onClick={async () => {
              setSide(null);
              setShowTopicSelection(false);
              setChosenSide(null);
              setSelectedTopic('');
              localStorage.removeItem('playerSide');
              localStorage.removeItem('debateTopic');
              try {
                await fetch('/api/reset', { method: 'POST' });
              } catch (e) { console.log('Reset failed', e); }
            }}
          >
            FORFEIT & RESET
          </button>
        </div>
      </div>
    );
  }

  if (showTopicSelection) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="glass-panel rounded-2xl shadow-2xl p-8 max-w-2xl w-full flex flex-col items-center">
          <h1 className="font-black text-3xl mb-6 text-white text-center">DEFINE THE BATTLEFIELD</h1>
          
          <div className="flex items-center gap-3 mb-8 bg-black/30 px-6 py-2 rounded-full border border-white/10">
             <span className="text-gray-400 text-sm">REPRESENTING:</span>
             <span className={`font-bold ${chosenSide === 'A' ? 'text-blue-400' : 'text-red-400'}`}>
                {chosenSide === 'A' ? 'BRIGHTON' : 'NICK'}
             </span>
          </div>
          
          <div className="w-full mb-8">
            <label className="block text-gray-300 text-xs font-bold uppercase tracking-wider mb-3 ml-1">Select Topic</label>
            <div className="relative">
              <select 
                className="w-full p-4 rounded-xl bg-black/50 border border-white/20 text-white focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 appearance-none cursor-pointer hover:bg-black/60 transition-colors"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
              >
                <option value="" className="bg-slate-900 text-gray-500">-- Choose your battleground --</option>
                {DEBATE_TOPICS.map((topic, index) => (
                  <option key={index} value={topic} className="bg-slate-900 py-2">{topic}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">
                ▼
              </div>
            </div>
          </div>

          <div className="flex gap-4 w-full">
            <button
              className="flex-1 py-4 rounded-xl bg-white/5 text-gray-300 font-bold hover:bg-white/10 hover:text-white transition-all"
              onClick={() => {
                setShowTopicSelection(false);
                setChosenSide(null);
                setSelectedTopic('');
              }}
            >
              BACK
            </button>
            <button
              className={`flex-[2] py-4 rounded-xl font-bold text-lg shadow-lg transition-all ${
                !selectedTopic || settingTopic
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-black hover:scale-[1.02] hover:shadow-yellow-500/25'
              }`}
              onClick={handleStartDebate}
              disabled={!selectedTopic || settingTopic}
            >
              {settingTopic ? 'INITIALIZING...' : 'START DEBATE'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="glass-panel rounded-2xl shadow-2xl p-10 max-w-4xl w-full flex flex-col items-center relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-yellow-500 to-red-600"></div>
        <div className="absolute -left-20 -top-20 w-60 h-60 bg-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -right-20 -bottom-20 w-60 h-60 bg-red-600/20 rounded-full blur-3xl"></div>

        <h1 className="font-black text-6xl mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 tracking-tighter text-center z-10">
          TRUE GOTCHA
        </h1>
        <p className="text-yellow-500 font-bold tracking-[0.3em] text-sm mb-12 uppercase z-10">
          The Ultimate Debate Arena
        </p>
        
        {serverMotion && serverMotion.topic && (
          <div className="mb-10 p-6 bg-white/5 border border-white/10 rounded-2xl w-full max-w-2xl text-center backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
            <p className="text-green-400 font-bold text-xs uppercase tracking-widest mb-2">Active Battle In Progress</p>
            <p className="text-white font-medium text-lg">"{serverMotion.topic}"</p>
            <div className="absolute inset-0 bg-green-500/5 group-hover:bg-green-500/10 transition-colors pointer-events-none"></div>
          </div>
        )}
        
        <p className="text-gray-400 mb-8 font-medium">CHOOSE YOUR FIGHTER</p>
        
        <div className="flex flex-col md:flex-row gap-6 w-full max-w-3xl z-10">
          <button
            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border border-slate-700 hover:border-blue-500 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20"
            onClick={() => handlePick('A')}
          >
            <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="p-8 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-blue-900/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border-2 border-blue-500/30 group-hover:border-blue-400">
                <span className="text-3xl">🛡️</span>
              </div>
              <h2 className="text-2xl font-black text-white mb-1 group-hover:text-blue-400 transition-colors">BRIGHTON</h2>
              <span className="text-xs font-bold text-blue-500 uppercase tracking-wider">Representative A</span>
            </div>
          </button>

          <div className="flex items-center justify-center">
             <span className="text-2xl font-black text-white/20 italic">VS</span>
          </div>

          <button
            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border border-slate-700 hover:border-red-500 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20"
            onClick={() => handlePick('B')}
          >
             <div className="absolute inset-0 bg-red-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="p-8 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-red-900/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border-2 border-red-500/30 group-hover:border-red-400">
                <span className="text-3xl">⚔️</span>
              </div>
              <h2 className="text-2xl font-black text-white mb-1 group-hover:text-red-400 transition-colors">NICK</h2>
              <span className="text-xs font-bold text-red-500 uppercase tracking-wider">Representative B</span>
            </div>
          </button>
        </div>
        
        <div className="mt-12 flex gap-4">
           {(localStorage.getItem('playerSide') || localStorage.getItem('debateTopic')) && (
            <button
              className="px-6 py-2 text-xs font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-widest border border-transparent hover:border-white/10 rounded-full"
              onClick={async () => {
                localStorage.removeItem('playerSide');
                localStorage.removeItem('debateTopic');
                setSide(null);
                setShowTopicSelection(false);
                setChosenSide(null);
                setSelectedTopic('');
                try {
                  await fetch('/api/reset', { method: 'POST' });
                } catch (e) {
                  console.log('Reset failed', e);
                }
              }}
            >
              Reset System
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

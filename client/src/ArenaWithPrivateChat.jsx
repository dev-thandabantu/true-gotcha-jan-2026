
import DebateChat from './DebateChat';
import PrivateChat from './PrivateChat';
import { useState } from 'react';
import { useApi } from './hooks';

export default function ArenaWithPrivateChat() {
  const [currentTurn, setCurrentTurn] = useState('A');
  const [assessmentError, setAssessmentError] = useState('');
  const { makeRequest, loading: assessmentLoading } = useApi();
  const side = localStorage.getItem('playerSide');
  const isMyTurn = side === currentTurn;
  const [challengeResult, setChallengeResult] = useState(null);

  const handleRequestAssessment = async (isChallenge = false) => {
    setAssessmentError('');
    setChallengeResult(null);
    try {
      const result = await makeRequest('/api/request-assessment', {
        method: 'POST',
        retries: 2,
        retryDelay: 1500
      });

      if (isChallenge) {
        if (result.gotcha) {
          setChallengeResult({ success: true, message: "GOTCHA VERIFIED! OPPONENT PENALIZED!" });
        } else {
          setChallengeResult({ success: false, message: "NO VIOLATION FOUND. JUDGE UPHOLDS STATEMENT." });
        }
        setTimeout(() => setChallengeResult(null), 5000);
      }

    } catch (error) {
      console.error('Failed to request assessment:', error);
      setAssessmentError(error.message);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-[#020617] overflow-hidden">
      {/* Main Arena Area (Left/Center) */}
      <div className="flex-1 flex flex-col p-4 md:p-6 gap-6 h-full relative">
        <DebateChat onTurnChange={setCurrentTurn} />

        {/* Challenge Controls */}
        <div className="flex justify-center gap-4 relative z-10">
          {/* Standard Assessment Button */}
          <button
            onClick={() => handleRequestAssessment(false)}
            disabled={assessmentLoading}
            className={`px-6 py-3 rounded-lg font-bold text-sm tracking-widest uppercase transition-all ${assessmentLoading
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                : 'bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 hover:text-white hover:border-white/30'
              }`}
          >
            {assessmentLoading ? 'Judges Reviewing...' : 'Request Ruling'}
          </button>

          {/* GOTCHA CHALLENGE Button - The "Super Move" */}
          <div className="relative group">
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-yellow-600 rounded-lg blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <button
              onClick={() => handleRequestAssessment(true)}
              disabled={assessmentLoading}
              className={`relative px-8 py-3 bg-black rounded-lg leading-none flex items-center divide-x divide-gray-600 ${assessmentLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                }`}
            >
              <span className="flex items-center space-x-2 px-2 text-yellow-500">
                <span className="text-xl">⚡</span>
                <span className="font-black italic tracking-wider">GOTCHA CHALLENGE</span>
              </span>
            </button>
          </div>
        </div>

        {/* Challenge Feedback Toast */}
        {challengeResult && (
          <div className={`absolute bottom-24 left-1/2 transform -translate-x-1/2 px-6 py-4 rounded-xl shadow-2xl border-2 animate-bounce z-50 ${challengeResult.success ? 'bg-green-900/90 border-green-500 text-green-100' : 'bg-red-900/90 border-red-500 text-red-100'}`}>
            <div className="font-black uppercase tracking-widest text-center">{challengeResult.message}</div>
          </div>
        )}

        {assessmentError && (
          <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 mt-2 text-red-500 bg-black/80 px-4 py-2 rounded text-xs">
            {assessmentError}
          </div>
        )}
      </div>

      {/* Side Panel (Private Chat / Strategy) */}
      <div className="w-full md:w-[400px] border-l border-white/10 bg-[#0f172a]/50 p-4 flex flex-col h-[300px] md:h-full">
        <PrivateChat embedded disabled={!isMyTurn} />
        {!isMyTurn && (
          <div className="mt-4 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-center animate-pulse">
            <p className="text-yellow-500 font-bold text-xs uppercase tracking-widest">Enemy Turn in Progress</p>
            <p className="text-gray-400 text-xs mt-1">Analyze their arguments. Prepare your counter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

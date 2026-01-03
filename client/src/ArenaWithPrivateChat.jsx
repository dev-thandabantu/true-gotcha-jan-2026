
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
  
  const handleRequestAssessment = async () => {
    setAssessmentError('');
    try {
      await makeRequest('/api/request-assessment', {
        method: 'POST',
        retries: 2, // Retry twice for server errors
        retryDelay: 1500
      });
      
      // Assessment successful - the moderator response will appear in the chat automatically
    } catch (error) {
      console.error('Failed to request assessment:', error);
      setAssessmentError(error.message);
    }
  };
  
  return (
    <div className="flex flex-col md:flex-row gap-6 w-full max-w-6xl mx-auto mt-8 px-2">
      <div className="flex-1 min-w-[320px]">
        <DebateChat onTurnChange={setCurrentTurn} />
        
        {/* DRAMATIC Assessment Button */}
        <div className="mt-4 flex flex-col items-center">
          <button
            onClick={handleRequestAssessment}
            disabled={assessmentLoading}
            className={`px-8 py-4 rounded-lg font-black text-xl transition-all transform hover:scale-105 ${
              assessmentLoading 
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                : 'bg-gradient-to-r from-yellow-500 to-red-500 text-black hover:from-yellow-400 hover:to-red-400 cursor-pointer shadow-lg shadow-yellow-500/50 animate-pulse'
            }`}
            >
              {assessmentLoading ? 'JUDGING IN PROGRESS...' : 'CALL THE JUDGE!'}
            </button>          {assessmentError && (
            <div className="mt-2 text-red-600 text-sm text-center max-w-md">
              {assessmentError}
            </div>
          )}
          
          {/* GOTCHA CHALLENGE Button */}
          <div className="mt-3 flex justify-center">
            <button
              className="px-6 py-2 bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold rounded-lg
                         hover:from-red-500 hover:to-orange-500 transform hover:scale-105 transition-all
                         shadow-lg shadow-red-500/30"
              onClick={() => alert('GOTCHA CHALLENGE! This feature is coming soon - for now use "Request Assessment" to catch contradictions!')}
            >
              GOTCHA CHALLENGE!
            </button>
          </div>
        </div>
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

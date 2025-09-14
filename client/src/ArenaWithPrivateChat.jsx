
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
        
        {/* Request Assessment Button */}
        <div className="mt-4 flex flex-col items-center">
          <button
            onClick={handleRequestAssessment}
            disabled={assessmentLoading}
            className={`px-6 py-3 rounded-lg font-semibold text-white transition-colors ${
              assessmentLoading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-purple-600 hover:bg-purple-700 cursor-pointer'
            }`}
          >
            {assessmentLoading ? 'Requesting Assessment...' : 'Request Moderator Assessment'}
          </button>
          
          {assessmentError && (
            <div className="mt-2 text-red-600 text-sm text-center max-w-md">
              {assessmentError}
            </div>
          )}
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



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
          
          // If player has a side but no local topic, and server has a topic, update local storage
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
    
    // Poll for server updates every 3 seconds if player has a side but no local topic yet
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
        // Set the shared topic on the server with retry logic
        await makeRequest('/api/set-topic', {
          method: 'POST',
          body: JSON.stringify({ topic: selectedTopic }),
          retries: 2,
          retryDelay: 1000
        });
        
        setSide(chosenSide);
        // Still store locally for continuity
        localStorage.setItem('debateTopic', selectedTopic);
        navigate('/arena');
      } catch (error) {
        console.error('Failed to set debate topic:', error);
        // Error is handled by useApi hook and displayed in UI
      }
    }
  };
  
  // Show continue option only if user has a side AND a topic
  const hasExistingSession = side && (localStorage.getItem('debateTopic') || serverMotion);

  // Show loading while checking server state
  if (checkingServer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100">
        <div className="bg-white rounded-xl shadow-xl px-8 py-10 min-w-[320px] flex flex-col items-center">
          <h1 className="font-extrabold text-3xl mb-4 text-indigo-900">Loading...</h1>
          <p className="text-gray-700">Checking for active debates...</p>
        </div>
      </div>
    );
  }

  if (hasExistingSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100">
        <div className="bg-white rounded-xl shadow-xl px-8 py-10 min-w-[320px] flex flex-col items-center">
          <h1 className="font-extrabold text-3xl mb-2 text-indigo-900">Welcome Back!</h1>
          <p className="text-gray-700 mb-4">You are playing as:</p>
          <div className={`px-6 py-3 rounded-lg font-bold text-white mb-6 ${side === 'A' ? 'bg-indigo-500' : 'bg-orange-400'}`}>
            {side === 'A' ? 'Brighton (Rep A)' : 'Nick (Rep B)'}
          </div>
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-center">
            <p className="text-sm font-semibold text-blue-900 mb-1">Current Topic:</p>
            <p className="text-blue-800 text-sm">{serverMotion || localStorage.getItem('debateTopic')}</p>
          </div>
          <button
            className="mb-3 px-10 py-4 text-lg rounded-lg border-none bg-green-500 text-white font-semibold cursor-pointer shadow-md hover:bg-green-600 transition"
            onClick={() => navigate('/arena')}
          >
            Continue Debate
          </button>
          <button
            className="px-8 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-700 font-semibold cursor-pointer hover:bg-gray-50 transition"
            onClick={async () => {
              // Reset local state
              setSide(null);
              setShowTopicSelection(false);
              setChosenSide(null);
              setSelectedTopic('');
              localStorage.removeItem('playerSide');
              localStorage.removeItem('debateTopic');
              
              // Reset server state
              try {
                await fetch('/api/reset', { method: 'POST' });
              } catch (e) {
                console.log('Could not reset server state:', e);
              }
            }}
          >
            Start New Debate
          </button>
        </div>
      </div>
    );
  }

  // Show topic selection after side is chosen
  if (showTopicSelection) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100">
        <div className="bg-white rounded-xl shadow-xl px-8 py-10 max-w-2xl w-full mx-4 flex flex-col items-center">
          <h1 className="font-extrabold text-3xl mb-2 text-indigo-900">Choose Debate Topic</h1>
          <p className="text-gray-700 mb-4">Playing as: <span className={`font-bold ${chosenSide === 'A' ? 'text-indigo-600' : 'text-orange-600'}`}>
            {chosenSide === 'A' ? 'Brighton (Rep A)' : 'Nick (Rep B)'}
          </span></p>
          
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> Each player picks their own topic for this demo. 
              In a real multiplayer version, players would agree on a single topic together.
            </p>
          </div>
          
          <div className="w-full mb-6">
            <label className="block text-gray-700 text-sm font-semibold mb-3">Select a topic to debate:</label>
            <select 
              className="w-full p-3 border border-gray-300 rounded-lg text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
            >
              <option value="">-- Choose a topic --</option>
              {DEBATE_TOPICS.map((topic, index) => (
                <option key={index} value={topic}>{topic}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-4">
            <button
              className="px-8 py-3 text-lg rounded-lg border border-gray-300 bg-white text-gray-700 font-semibold cursor-pointer hover:bg-gray-50 transition"
              onClick={() => {
                setShowTopicSelection(false);
                setChosenSide(null);
                setSelectedTopic('');
              }}
            >
              Back
            </button>
            <button
              className={`px-10 py-3 text-lg rounded-lg border-none font-semibold cursor-pointer shadow-md transition ${
                !selectedTopic || settingTopic
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-500 text-white hover:bg-green-600'
              }`}
              onClick={handleStartDebate}
              disabled={!selectedTopic || settingTopic}
            >
              {settingTopic ? 'Setting Topic...' : 'Start Debate'}
            </button>
          </div>
          
          {topicError && (
            <div className="mt-4 text-red-600 text-sm text-center">
              Failed to set topic: {topicError}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100">
      <div className="bg-white rounded-xl shadow-xl px-8 py-10 min-w-[320px] flex flex-col items-center">
        <h1 className="font-extrabold text-3xl mb-2 text-indigo-900">True Gotcha Debate</h1>
        
        {/* Show topic notification if set by server */}
        {serverMotion && serverMotion.topic && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
            <p className="text-green-800 font-semibold mb-1">Topic Set!</p>
            <p className="text-green-700 text-sm">"{serverMotion.topic}"</p>
            <p className="text-green-600 text-xs mt-1">Someone chose this debate topic. Pick your side to join!</p>
          </div>
        )}
        
        <p className="text-gray-700 mb-6">Pick your side to begin:</p>
        
        {/* Show clear session button if there's any stored data */}
        {(localStorage.getItem('playerSide') || localStorage.getItem('debateTopic')) && (
          <div className="mb-4 text-center">
            <button
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-700 font-semibold cursor-pointer hover:bg-gray-50 transition"
              onClick={async () => {
                // Reset local state
                localStorage.removeItem('playerSide');
                localStorage.removeItem('debateTopic');
                setSide(null);
                setShowTopicSelection(false);
                setChosenSide(null);
                setSelectedTopic('');
                
                // Reset server state
                try {
                  await fetch('/api/reset', { method: 'POST' });
                } catch (e) {
                  console.log('Could not reset server state:', e);
                }
              }}
            >
              🗑️ Clear Session & Start Fresh
            </button>
          </div>
        )}
        <button
          className="m-2 px-10 py-4 text-lg rounded-lg border-none bg-indigo-500 text-white font-semibold cursor-pointer shadow-md hover:bg-indigo-600 transition"
          onClick={() => handlePick('A')}
        >
          Brighton (Rep A)
        </button>
        <button
          className="m-2 px-10 py-4 text-lg rounded-lg border-none bg-orange-400 text-white font-semibold cursor-pointer shadow-md hover:bg-orange-500 transition"
          onClick={() => handlePick('B')}
        >
          Nick (Rep B)
        </button>
      </div>
      <div className="mt-10 text-gray-400 text-sm">
        <span>Proof-of-concept debate game &copy; 2025</span>
      </div>
    </div>
  );
}

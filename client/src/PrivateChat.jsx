

import { useState } from 'react';
import RoleAvatar from './RoleAvatar';
import { useNavigate } from 'react-router-dom';
import { usePlayerSide, useApi } from './hooks';

export default function PrivateChat({ embedded = false, disabled = false }) {
  const [input, setInput] = useState('');
  const [chat, setChat] = useState([]); // {from, text}
  const [draft, setDraft] = useState('');
  const navigate = useNavigate();
  const [side] = usePlayerSide();
  const { makeRequest, loading, error, setError } = useApi();

  const handleSend = async () => {
    if (!input.trim() || !side) return;
    const userMessage = input.trim();
    setInput('');
    setChat(prev => [...prev, { from: 'you', text: userMessage }]);
    setError(''); // Clear previous errors
    
    try {
      const data = await makeRequest(`/api/rep/${side}`, {
        method: 'POST',
        body: JSON.stringify({ 
          message: userMessage
        })
      });
      
      if (data.draft) {
        setDraft(data.draft);
        setChat(prev => [...prev, { from: 'rep', text: data.draft }]);
      } else {
        setError('Rep did not provide a response.');
        setChat(prev => [...prev, { from: 'rep', text: 'I need more context to help you. Can you be more specific?' }]);
      }
    } catch (e) {
      setChat(prev => [...prev, { from: 'rep', text: 'Sorry, I encountered an error. Please try again.' }]);
    }
  };

  const handleSendToDebate = async () => {
    if (!draft || !side) return;
    
    try {
      // Send the current draft directly to the arena (no re-processing to avoid dulling)
      const data = await makeRequest('/api/send-to-moderator', {
        method: 'POST',
        body: JSON.stringify({ rep: side, draft: draft })
      });
      
      if (data.success) {
        // Clear the draft after successful submission
        const sentDraft = draft;
        setDraft('');
        setChat(prev => [...prev, { 
          from: 'system', 
          text: `✅ Sent to arena: "${sentDraft.substring(0, 100)}${sentDraft.length > 100 ? '...' : ''}"` 
        }]);
        if (!embedded) {
          navigate('/arena');
        }
      }
    } catch (e) {
      setChat(prev => [...prev, { from: 'rep', text: 'Sorry, I had trouble formatting your debate response. Please try again.' }]);
    }
  };

  return (
    <div className={`max-w-lg ${embedded ? 'mt-0' : 'mx-auto mt-10'} p-6 border border-gray-200 rounded-xl bg-white shadow-lg`}>
      {!embedded && (
        <h2 className="mb-3 text-xl font-bold text-indigo-800">Private Chat with Rep {side}</h2>
      )}
      <div className="min-h-[120px] mb-4 bg-slate-50 rounded-md p-3 border border-slate-100">
        {chat.map((msg, i) => (
          <div key={i} className={`flex items-start gap-2 my-2 ${msg.from === 'you' ? 'justify-end' : 'justify-start'}`}>
            {msg.from !== 'you' && <RoleAvatar role="rep" size={32} />}
            <div className={`px-4 py-2 rounded-lg max-w-[70%] text-sm shadow-sm ${msg.from === 'you' ? 'bg-blue-100 text-blue-900' : 'bg-indigo-100 text-indigo-900'}`}>
              <span className="font-semibold mr-1">{msg.from === 'you' ? 'You' : 'Rep'}:</span> {msg.text}
            </div>
            {msg.from === 'you' && <RoleAvatar role="you" size={32} />}
          </div>
        ))}
        {loading && <div className="text-gray-400 text-center mt-2">Thinking<span className="animate-pulse">...</span></div>}
      </div>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => (e.key === 'Enter' && !disabled) && handleSend()}
          placeholder={disabled ? "Wait for your turn..." : "Type your message..."}
          className="flex-1 p-2 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          disabled={loading || disabled}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim() || disabled}
          className="px-4 py-2 bg-indigo-500 text-white rounded font-semibold disabled:opacity-50 hover:bg-indigo-600 transition"
        >Send</button>
      </div>
      <div className="mt-5 text-center">
        <button
          onClick={handleSendToDebate}
          disabled={!draft || loading || disabled}
          className={`px-8 py-3 rounded-lg font-black text-lg transition-all transform hover:scale-105 ${
            !draft || loading || disabled
              ? 'bg-gray-500 text-gray-300 cursor-not-allowed opacity-50'
              : 'bg-gradient-to-r from-green-500 to-blue-500 text-white hover:from-green-400 hover:to-blue-400 shadow-lg shadow-green-500/50 animate-pulse'
          }`}
        >
          {loading ? 'LAUNCHING ATTACK...' : 'LAUNCH ATTACK!'}
        </button>
        {draft && (
          <p className="text-xs text-green-400 mt-2 font-semibold">
            Your weapon is ready! Click to strike! ↑
          </p>
        )}
        {!draft && (
          <p className="text-xs text-yellow-400 mt-2">
            Strategize with your AI warrior first
          </p>
        )}
        
        {/* TRASH TALK SUGGESTIONS */}
        {draft && (
          <div className="mt-3 p-2 bg-red-900/20 border border-red-500 rounded text-xs">
            <p className="text-red-400 font-bold mb-1">QUICK ATTACK PHRASES:</p>
            <div className="text-red-300 space-y-1">
              <div>"Hold up, didn't you just say..."</div>
              <div>"That contradicts your earlier point about..."</div>
              <div>"Explain how that makes sense when..."</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

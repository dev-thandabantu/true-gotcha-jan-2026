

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
    
    try {
      const data = await makeRequest(`/api/rep/${side}`, {
        method: 'POST',
        body: JSON.stringify({ 
          message: userMessage,
          topic: localStorage.getItem('debateTopic') 
        })
      });
      
      if (data.draft) {
        setDraft(data.draft);
        setChat(prev => [...prev, { from: 'rep', text: data.draft }]);
      } else {
        setError('Rep did not provide a response.');
      }
    } catch (e) {
      setChat(prev => [...prev, { from: 'rep', text: 'Sorry, I encountered an error. Please try again.' }]);
    }
  };

  const handleSendToDebate = async () => {
    if (!draft || !side) return;
    
    try {
      // First, ask the rep to format a debate-ready response
      const formatData = await makeRequest(`/api/rep/${side}`, {
        method: 'POST',
        body: JSON.stringify({ 
          message: "Based on our discussion, please create a direct debate response that I can send to the arena. This should be formatted as a natural debate statement that directly addresses the opponent's points and sounds like me speaking in a real debate. Start with my name and make it sound conversational.",
          topic: localStorage.getItem('debateTopic') 
        })
      });
      
      if (!formatData.draft) {
        throw new Error('Rep could not format debate response');
      }
      
      // Now send the formatted response to the moderator
      const data = await makeRequest('/api/send-to-moderator', {
        method: 'POST',
        body: JSON.stringify({ rep: side, draft: formatData.draft })
      });
      
      if (data.success) {
        // Clear the draft after successful submission
        setDraft('');
        setChat(prev => [...prev, { 
          from: 'system', 
          text: `✅ Sent to debate: "${formatData.draft.substring(0, 100)}${formatData.draft.length > 100 ? '...' : ''}"` 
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
          className="px-8 py-3 bg-blue-500 text-white rounded font-bold disabled:opacity-50 hover:bg-blue-600 transition"
        >
          Send My Debate Response
        </button>
        {draft && (
          <p className="text-xs text-gray-600 mt-2">
            Your rep will craft a debate-ready response based on your discussion ↑
          </p>
        )}
        {!draft && (
          <p className="text-xs text-gray-500 mt-2">
            Chat with your rep first to plan your debate strategy
          </p>
        )}
      </div>
    </div>
  );
}

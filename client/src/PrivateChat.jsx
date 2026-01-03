

import { useState } from 'react';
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
    setError('');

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
      const data = await makeRequest('/api/send-to-moderator', {
        method: 'POST',
        body: JSON.stringify({ rep: side, draft: draft })
      });

      if (data.success) {
        const sentDraft = draft;
        setDraft('');
        setChat(prev => [...prev, {
          from: 'system',
          text: `✅ Strike launched: "${sentDraft.substring(0, 50)}..."`
        }]);
        if (!embedded) {
          navigate('/arena');
        }
      }
    } catch (e) {
      setChat(prev => [...prev, { from: 'rep', text: 'Weapon system malfunction. Please try again.' }]);
    }
  };

  return (
    <div className={`glass-panel rounded-2xl border border-white/10 flex flex-col h-full overflow-hidden ${embedded ? '' : 'mx-auto max-w-lg mt-10'}`}>

      {/* Header */}
      <div className="bg-black/40 p-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">War Room // {side === 'A' ? 'Brighton Log' : 'Nick Log'}</span>
        </div>
        {disabled && (
          <span className="text-[10px] bg-red-500/20 text-red-500 px-2 py-1 rounded font-bold uppercase">Enemy Turn</span>
        )}
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20 min-h-[300px]">
        {chat.length === 0 && (
          <div className="text-center text-gray-600 text-xs mt-10">
            <p>Awaiting strategic command...</p>
          </div>
        )}
        {chat.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.from === 'you' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${msg.from === 'you'
                ? 'bg-blue-600/20 text-blue-100 border border-blue-500/30'
                : msg.from === 'system'
                  ? 'bg-green-900/20 text-green-300 border border-green-500/30 w-full text-center font-mono'
                  : 'bg-white/5 text-gray-300 border border-white/10'
              }`}>
              {msg.text}
            </div>
            {msg.from !== 'system' && (
              <span className="text-[9px] text-gray-600 mt-1 uppercase tracking-widest">{msg.from === 'you' ? 'Cmdr' : 'AI Ops'}</span>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-start">
            <div className="bg-white/5 text-gray-400 px-3 py-2 rounded-xl text-xs animate-pulse">
              Processing tactical response...
            </div>
          </div>
        )}
      </div>

      {/* Action Area */}
      <div className="p-3 bg-black/40 border-t border-white/10">
        {error && <div className="text-red-400 text-xs mb-2 px-2">⚠️ {error}</div>}

        {/* Input */}
        <div className="flex gap-2 mb-3">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => (e.key === 'Enter' && !disabled) && handleSend()}
            placeholder={disabled ? "Surveillance mode..." : "Enter strategy..."}
            className="flex-1 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-600 disabled:opacity-50"
            disabled={loading || disabled}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim() || disabled}
            className="px-4 py-2 bg-white/10 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            PULL
          </button>
        </div>

        {/* Deploy Button */}
        <button
          onClick={handleSendToDebate}
          disabled={!draft || loading || disabled}
          className={`w-full py-3 rounded-lg font-black uppercase tracking-[0.2em] text-sm transition-all relative overflow-hidden group ${!draft || loading || disabled
              ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg hover:shadow-green-500/30 hover:scale-[1.01] active:scale-[0.99]'
            }`}
        >
          <span className="relative z-10">{loading ? 'ARMING...' : 'DEPLOY ARGUMENT'}</span>
          {!disabled && draft && <div className="absolute inset-0 bg-green-400/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>}
        </button>

        {/* Status Text inside panel */}
        {draft && (
          <div className="mt-2 text-[10px] text-green-400/70 text-center font-mono uppercase">
            Payload ready for deployment
          </div>
        )}
      </div>
    </div>
  );
}

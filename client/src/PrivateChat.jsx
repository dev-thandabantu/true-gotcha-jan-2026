

import { useState } from 'react';
import RoleAvatar from './RoleAvatar';
import { useNavigate } from 'react-router-dom';

export default function PrivateChat({ embedded = false, disabled = false }) {
  const [input, setInput] = useState('');
  const [chat, setChat] = useState([]); // {from, text}
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const side = localStorage.getItem('playerSide');

  const handleSend = async () => {
    if (!input.trim()) return;
    setChat([...chat, { from: 'you', text: input }]);
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/rep/${side}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      const data = await res.json();
      if (data.draft) {
        setDraft(data.draft);
        setChat(c => [...c, { from: 'rep', text: data.draft }]);
      } else {
        setError('Rep did not respond.');
      }
    } catch (e) {
      setError('Error contacting Rep.');
      setChat(c => [...c, { from: 'rep', text: 'Error contacting Rep.' }]);
    }
    setInput('');
    setLoading(false);
  };

  const handleSendToDebate = async () => {
    if (!draft) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/send-to-moderator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rep: side, draft })
      });
      const data = await res.json();
      if (data.error) {
        setError('Error from Moderator: ' + data.error);
      } else {
        navigate('/arena');
      }
    } catch (e) {
      setError('Error sending to Moderator');
    }
    setLoading(false);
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
          Send to Debate
        </button>
      </div>
    </div>
  );
}



import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PrivateChat() {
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
    <div style={{ maxWidth: 500, margin: '40px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8, background: '#fff' }}>
      <h2 style={{ marginBottom: 12 }}>Private Chat with Rep {side}</h2>
      <div style={{ minHeight: 120, marginBottom: 16, background: '#f7f7fa', borderRadius: 6, padding: 10, border: '1px solid #eee' }}>
        {chat.map((msg, i) => (
          <div key={i} style={{ textAlign: msg.from === 'you' ? 'right' : 'left', margin: '6px 0' }}>
            <b>{msg.from === 'you' ? 'You' : 'Rep'}:</b> {msg.text}
          </div>
        ))}
        {loading && <div style={{ color: '#888', textAlign: 'center', marginTop: 10 }}>Thinking<span className="dot">...</span></div>}
      </div>
      {error && <div style={{ color: '#e00', marginBottom: 10 }}>{error}</div>}
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
          style={{ flex: 1, padding: 8, borderRadius: 4, border: '1px solid #bbb' }}
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading || !input.trim()} style={{ padding: '8px 18px' }}>Send</button>
      </div>
      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <button onClick={handleSendToDebate} disabled={!draft || loading} style={{ padding: '10px 32px', background: '#007bff', color: '#fff', border: 'none', borderRadius: 4, fontWeight: 600 }}>
          Send to Debate
        </button>
      </div>
    </div>
  );
}

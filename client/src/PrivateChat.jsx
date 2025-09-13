
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PrivateChat() {
  const [input, setInput] = useState('');
  const [chat, setChat] = useState([]); // {from, text}
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const side = localStorage.getItem('playerSide');

  const handleSend = async () => {
    if (!input.trim()) return;
    setChat([...chat, { from: 'you', text: input }]);
    setLoading(true);
    try {
      const res = await fetch(`/api/rep/${side}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      const data = await res.json();
      setDraft(data.draft);
      setChat(c => [...c, { from: 'rep', text: data.draft }]);
    } catch (e) {
      setChat(c => [...c, { from: 'rep', text: 'Error contacting Rep.' }]);
    }
    setInput('');
    setLoading(false);
  };

  const handleSendToDebate = async () => {
    if (!draft) return;
    setLoading(true);
    try {
      const res = await fetch('/api/send-to-moderator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rep: side, draft })
      });
      const data = await res.json();
      // Optionally show result here
      navigate('/arena');
    } catch (e) {
      alert('Error sending to Moderator');
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 500, margin: '40px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
      <h2>Private Chat with Rep {side}</h2>
      <div style={{ minHeight: 120, marginBottom: 16 }}>
        {chat.map((msg, i) => (
          <div key={i} style={{ textAlign: msg.from === 'you' ? 'right' : 'left', margin: '6px 0' }}>
            <b>{msg.from === 'you' ? 'You' : 'Rep'}:</b> {msg.text}
          </div>
        ))}
      </div>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handleSend()}
        placeholder="Type your message..."
        style={{ width: '80%', marginRight: 8 }}
        disabled={loading}
      />
      <button onClick={handleSend} disabled={loading || !input.trim()}>Send</button>
      <div style={{ marginTop: 20 }}>
        <button onClick={handleSendToDebate} disabled={!draft || loading}>
          Send to Debate
        </button>
      </div>
    </div>
  );
}

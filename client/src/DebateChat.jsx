
import { useEffect, useState } from 'react';

export default function DebateChat() {
  const [arena, setArena] = useState([]); // messages
  const [players, setPlayers] = useState({});
  const [scores, setScores] = useState({});

  useEffect(() => {
    let mounted = true;
    const fetchState = async () => {
      try {
        const res = await fetch('/api/state');
        const data = await res.json();
        if (mounted) {
          setArena(data.messages || []);
          setPlayers(data.players || {});
          setScores(data.scores || {});
        }
      } catch {}
    };
    fetchState();
    const interval = setInterval(fetchState, 2000);
    return () => { mounted = false; clearInterval(interval); };
  }, []);

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: 20 }}>
      <h2>Debate Arena</h2>
      <div style={{ marginBottom: 16 }}>
        <b>{players.A || 'A'} (Score: {scores.A ?? 0}, Respect: {scores.respectA ?? 0})</b> vs. <b>{players.B || 'B'} (Score: {scores.B ?? 0}, Respect: {scores.respectB ?? 0})</b>
      </div>
      <div style={{ minHeight: 200, border: '1px solid #ccc', borderRadius: 8, padding: 12, background: '#fafafa' }}>
        {arena.length === 0 && <div style={{ color: '#888' }}>No arguments yet.</div>}
        {arena.map((msg, i) => (
          <div key={i} style={{ margin: '10px 0', padding: 8, borderRadius: 6, background: msg.gotcha ? '#ffeaea' : '#fff', border: msg.gotcha ? '1px solid #e00' : '1px solid #eee' }}>
            <b>{msg.role === 'A' ? players.A : msg.role === 'B' ? players.B : 'Moderator'}:</b> {msg.content}
            {msg.gotcha && (
              <span style={{ color: '#e00', marginLeft: 8 }} title="Gotcha!">⚡ Gotcha! {msg.evidence && <span>({msg.evidence})</span>}</span>
            )}
            {msg.scoreDelta ? (
              <span style={{ color: '#007', marginLeft: 8 }}>Score: {msg.scoreDelta > 0 ? '+' : ''}{msg.scoreDelta}</span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

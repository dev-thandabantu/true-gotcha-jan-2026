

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
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
      padding: 0, margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
    }}>
      <div style={{ maxWidth: 700, width: '100%', margin: '40px auto', padding: 24, background: '#fff', borderRadius: 12, boxShadow: '0 4px 24px #0001' }}>
        <h2 style={{ color: '#2d2d6a', fontWeight: 700, marginBottom: 12 }}>Debate Arena</h2>
        <div style={{ marginBottom: 18, fontSize: 16, color: '#444' }}>
          <b>{players.A || 'A'} <span style={{ color: '#6366f1' }}>(Score: {scores.A ?? 0}, Respect: {scores.respectA ?? 0})</span></b>
          <span style={{ margin: '0 16px', color: '#aaa' }}>vs.</span>
          <b>{players.B || 'B'} <span style={{ color: '#f59e42' }}>(Score: {scores.B ?? 0}, Respect: {scores.respectB ?? 0})</span></b>
        </div>
        <div style={{ minHeight: 240, border: '1px solid #e0e7ff', borderRadius: 10, padding: 18, background: '#f7f7fa', boxShadow: '0 2px 8px #6366f111' }}>
          {arena.length === 0 && <div style={{ color: '#888', textAlign: 'center' }}>No arguments yet.</div>}
          {arena.map((msg, i) => (
            <div key={i} style={{
              margin: '14px 0', padding: 12, borderRadius: 8,
              background: msg.gotcha ? '#ffeaea' : '#fff',
              border: msg.gotcha ? '1.5px solid #e00' : '1.5px solid #eee',
              boxShadow: msg.gotcha ? '0 2px 8px #e003' : '0 1px 4px #0001',
              fontSize: 16,
            }}>
              <b style={{ color: msg.role === 'A' ? '#6366f1' : msg.role === 'B' ? '#f59e42' : '#2d2d6a' }}>
                {msg.role === 'A' ? players.A : msg.role === 'B' ? players.B : 'Moderator'}:
              </b> {msg.content}
              {msg.gotcha && (
                <span style={{ color: '#e00', marginLeft: 8, fontWeight: 600 }} title="Gotcha!">⚡ Gotcha! {msg.evidence && <span>({msg.evidence})</span>}</span>
              )}
              {msg.scoreDelta ? (
                <span style={{ color: '#007', marginLeft: 8 }}>Score: {msg.scoreDelta > 0 ? '+' : ''}{msg.scoreDelta}</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

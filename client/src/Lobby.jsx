

import { useNavigate } from 'react-router-dom';

export default function Lobby() {
  const navigate = useNavigate();

  const handlePick = (side) => {
    localStorage.setItem('playerSide', side);
    navigate('/private');
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
    }}>
      <div style={{
        background: '#fff', borderRadius: 12, boxShadow: '0 4px 24px #0001', padding: '40px 32px', minWidth: 320,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        <h1 style={{ fontWeight: 800, fontSize: 32, marginBottom: 8, color: '#2d2d6a' }}>True Gotcha Debate</h1>
        <p style={{ color: '#444', marginBottom: 24 }}>Pick your side to begin:</p>
        <button
          style={{ margin: 8, padding: '16px 40px', fontSize: 18, borderRadius: 8, border: 'none', background: '#6366f1', color: '#fff', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px #6366f133' }}
          onClick={() => handlePick('A')}
        >
          Brighton (Rep A)
        </button>
        <button
          style={{ margin: 8, padding: '16px 40px', fontSize: 18, borderRadius: 8, border: 'none', background: '#f59e42', color: '#fff', fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px #f59e4233' }}
          onClick={() => handlePick('B')}
        >
          Nick (Rep B)
        </button>
      </div>
      <div style={{ marginTop: 40, color: '#888', fontSize: 14 }}>
        <span>Proof-of-concept debate game &copy; 2025</span>
      </div>
    </div>
  );
}

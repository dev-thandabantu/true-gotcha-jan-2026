
import { useNavigate } from 'react-router-dom';

export default function Lobby() {
  const navigate = useNavigate();

  const handlePick = (side) => {
    localStorage.setItem('playerSide', side);
    navigate('/private');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 60 }}>
      <h2>Welcome to True Gotcha Debate</h2>
      <p>Pick your side:</p>
      <button style={{ margin: 8, padding: '12px 32px' }} onClick={() => handlePick('A')}>
        Brighton (Rep A)
      </button>
      <button style={{ margin: 8, padding: '12px 32px' }} onClick={() => handlePick('B')}>
        Nick (Rep B)
      </button>
    </div>
  );
}

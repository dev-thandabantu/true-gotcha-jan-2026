

import { useNavigate } from 'react-router-dom';

export default function Lobby() {
  const navigate = useNavigate();

  const handlePick = (side) => {
    localStorage.setItem('playerSide', side);
    navigate('/private');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100">
      <div className="bg-white rounded-xl shadow-xl px-8 py-10 min-w-[320px] flex flex-col items-center">
        <h1 className="font-extrabold text-3xl mb-2 text-indigo-900">True Gotcha Debate</h1>
        <p className="text-gray-700 mb-6">Pick your side to begin:</p>
        <button
          className="m-2 px-10 py-4 text-lg rounded-lg border-none bg-indigo-500 text-white font-semibold cursor-pointer shadow-md hover:bg-indigo-600 transition"
          onClick={() => handlePick('A')}
        >
          Brighton (Rep A)
        </button>
        <button
          className="m-2 px-10 py-4 text-lg rounded-lg border-none bg-orange-400 text-white font-semibold cursor-pointer shadow-md hover:bg-orange-500 transition"
          onClick={() => handlePick('B')}
        >
          Nick (Rep B)
        </button>
      </div>
      <div className="mt-10 text-gray-400 text-sm">
        <span>Proof-of-concept debate game &copy; 2025</span>
      </div>
    </div>
  );
}

// Simple avatar/icon component for Rep, Moderator, and Player
export default function RoleAvatar({ role, size = 36 }) {
  let bg = '', icon = '', label = '';
  if (role === 'you') {
    bg = 'bg-blue-400'; icon = '🧑'; label = 'You';
  } else if (role === 'rep') {
    bg = 'bg-indigo-500'; icon = '🤖'; label = 'Rep';
  } else if (role === 'moderator') {
    bg = 'bg-green-600'; icon = '🎤'; label = 'Moderator';
  } else {
    bg = 'bg-gray-400'; icon = '❓'; label = 'Unknown';
  }
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full text-white font-bold ${bg}`}
      style={{ width: size, height: size, fontSize: size * 0.6 }}
      title={label}
    >
      {icon}
    </span>
  );
}

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Lobby from './Lobby';
import PrivateChat from './PrivateChat';
import DebateChat from './DebateChat';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Lobby />} />
        <Route path="/private" element={<PrivateChat />} />
        <Route path="/arena" element={<DebateChat />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;

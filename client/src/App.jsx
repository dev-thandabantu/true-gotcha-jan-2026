import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Lobby from './Lobby';
import PrivateChat from './PrivateChat';
import DebateChat from './DebateChat';
import ArenaWithPrivateChat from './ArenaWithPrivateChat';
import Header from './Header';


function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Lobby />} />
        <Route path="/private" element={<PrivateChat />} />
  <Route path="/arena" element={<ArenaWithPrivateChat />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;

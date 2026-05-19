import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RQProvider } from './lib/react-query';
import { useAppStore } from './store/useAppStore';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import ChatLayout from './features/chat/ChatLayout';
import ChatWindow from './features/chat/ChatWindow';

function App() {
  const { user } = useAppStore();

  return (
    <RQProvider>
      <div className="stars" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/chat" /> : <Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/chat" element={user ? (
            <ChatLayout>
              <ChatWindow />
            </ChatLayout>
          ) : <Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </RQProvider>
  );
}

export default App;

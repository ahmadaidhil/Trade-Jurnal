import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getUser, isLoggedIn, setUser } from './utils/storage';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import TradesPage from './pages/TradesPage';
import AddTradePage from './pages/AddTradePage';
import JournalPage from './pages/JournalPage';
import ProfilePage from './pages/ProfilePage';
import './App.css';

function AppLayout({ user, onLogout, children }) {
  return (
    <div className="app-layout">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="app-main">
        {children}
      </main>
    </div>
  );
}

function ProtectedRoute({ user, onLogout, children }) {
  if (!user) return <Navigate to="/login" replace />;
  return (
    <AppLayout user={user} onLogout={onLogout}>
      {children}
    </AppLayout>
  );
}

export default function App() {
  const [user, setUserState] = useState(null);

  useEffect(() => {
    if (isLoggedIn()) {
      setUserState(getUser());
    }
  }, []);

  const handleLogin = (userData) => {
    setUserState(userData);
  };

  const handleLogout = () => {
    setUser({ ...user, isLoggedIn: false });
    setUserState(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? <Navigate to="/" replace /> : <LoginPage onLogin={handleLogin} />
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute user={user} onLogout={handleLogout}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trades"
          element={
            <ProtectedRoute user={user} onLogout={handleLogout}>
              <TradesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-trade"
          element={
            <ProtectedRoute user={user} onLogout={handleLogout}>
              <AddTradePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/journal"
          element={
            <ProtectedRoute user={user} onLogout={handleLogout}>
              <JournalPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute user={user} onLogout={handleLogout}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

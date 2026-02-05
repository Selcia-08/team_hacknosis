import { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './pages/Dashboard';

function App() {
  const [user, setUser] = useState({
    name: 'Dispatch Admin',
    email: 'admin@dispatch.com',
    username: 'admin'
  });

  // Clear localStorage on app initialization to ensure fresh data loads
  useEffect(() => {
    localStorage.removeItem('fair_dispatch_packages');
  }, []);

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <div className="app-shell">
      <Dashboard user={user} onLogout={handleLogout} />
    </div>
  );
}

export default App;

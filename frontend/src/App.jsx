import { useState, useEffect } from 'react';
import Header from './components/Header/Header';
import Dashboard from './components/Dashboard/Dashboard';
import ArchivePage from './components/ArchivePage/ArchivePage';
import UploadModal from './components/EditModule/UploadModal';
import DocTrackLogin from './components/Login/LoginForm.jsx';
import './components/Header/Header.css';
import './App.css';

const THEME_KEY = 'doctrack_theme';

function App() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadKey, setUploadKey] = useState(0);
  const [currentView, setCurrentView] = useState('dashboard');

  // Theme state (shared across all components)
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === 'dark' ? 'dark' : 'light';
  });

  // Apply theme to document root whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // Handle body scroll lock when modal is open
  useEffect(() => {
    if (isUploadOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isUploadOpen]);

  // Check for existing login session
  useEffect(() => {
    const stored = localStorage.getItem('doctrack_session');
    if (stored) {
      try {
        const session = JSON.parse(stored);
        if (session.user && session.loginAt) {
          setIsAuthenticated(true);
          setUser(session.user);
        } else {
          localStorage.removeItem('doctrack_session');
        }
      } catch (e) {
        localStorage.removeItem('doctrack_session');
      }
    }
  }, []);

  const handleLoginSuccess = (loggedInUser) => {
    setIsAuthenticated(true);
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('doctrack_session');
    setIsAuthenticated(false);
    setUser(null);
    setCurrentView('dashboard');
  };

  const handleUploadSuccess = () => {
    setUploadKey(prev => prev + 1);
    setIsUploadOpen(false);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Not authenticated → show login page, pass theme props
  if (!isAuthenticated) {
    return <DocTrackLogin onLoginSuccess={handleLoginSuccess} theme={theme} onToggleTheme={toggleTheme} />;
  }

  // Authenticated → show main app with Header
  return (
    <div className="app">
      <Header
        connected={true}
        user={user}
        onLogout={handleLogout}
        currentView={currentView}
        onViewChange={setCurrentView}
        theme={theme}
        onThemeToggle={toggleTheme}
      />
      {currentView === 'dashboard' ? (
        <Dashboard onUploadClick={() => setIsUploadOpen(true)} />
      ) : (
        <ArchivePage onBackClick={() => setCurrentView('dashboard')} />
      )}
      <UploadModal
        key={uploadKey}
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={handleUploadSuccess}
      />
    </div>
  );
}

export default App;
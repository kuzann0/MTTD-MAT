import React from 'react';

const Header = ({ 
  connected, 
  user, 
  onLogout, 
  currentView, 
  onViewChange,
  theme,
  onThemeToggle 
}) => {
  return (
    <header className="app-header">
      <div className="logo">DocTrack</div>
      
      {connected && (
        <nav>
          <button
            className={currentView === 'dashboard' ? 'active' : ''}
            onClick={() => onViewChange('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={currentView === 'archive' ? 'active' : ''}
            onClick={() => onViewChange('archive')}
          >
            Archive
          </button>
        </nav>
      )}

      <div className="header-actions">
        <button 
          className="theme-toggle-header" 
          onClick={onThemeToggle}
          aria-label="Toggle dark/light mode"
        >
          {theme === 'light' ? (
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
              <path d="M13.5 10A6 6 0 016 2.5a6 6 0 100 11 6.02 6.02 0 007.5-3.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 17 17" fill="none">
              <circle cx="8.5" cy="8.5" r="3" stroke="currentColor" strokeWidth="1.3" />
              <path d="M8.5 1.5v2M8.5 13.5v2M1.5 8.5h2M13.5 8.5h2M3.7 3.7l1.4 1.4M11.9 11.9l1.4 1.4M3.7 13.3l1.4-1.4M11.9 5.1l1.4-1.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          )}
        </button>

        {connected && user && (
          <div className="user-info">
            <span>Welcome, {user.name}</span>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
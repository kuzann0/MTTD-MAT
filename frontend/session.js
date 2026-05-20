/**
 * DocTrack Session Management
 * Handles session timeouts, monitoring, and logout
 */

(function() {
  'use strict';

  // Configuration
  const SESSION_CHECK_INTERVAL = 60000; // Check every minute
  const SESSION_TIMEOUT_WARN = 5 * 60 * 1000; // Warn 5 minutes before timeout
  const SESSION_TIMEOUT = 8 * 3600 * 1000; // 8 hours

  let sessionWarningShown = false;
  let lastActivityTime = Date.now();

  /**
   * Check session status
   */
  async function checkSession() {
    try {
      const res = await fetch('/backend/api/check_session.php');
      const data = await res.json();

      if (!data.loggedIn) {
        // Session expired or invalid
        if (window.location.pathname !== '/frontend/login.html' && !window.location.pathname.includes('login')) {
          showSessionExpiredModal();
        }
        return false;
      }

      // Reset warning if user is active
      sessionWarningShown = false;
      return true;
    } catch (error) {
      console.error('Session check failed:', error);
      return false;
    }
  }

  /**
   * Show session expiration warning
   */
  function showSessionWarningModal() {
    if (sessionWarningShown) return;
    sessionWarningShown = true;

    const modal = document.createElement('div');
    modal.id = 'session-warning-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.3s ease;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background: white;
      border-radius: 12px;
      padding: 32px;
      max-width: 400px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      animation: slideUp 0.3s ease;
    `;

    content.innerHTML = `
      <svg style="width: 48px; height: 48px; color: #ff9500; margin-bottom: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
      </svg>
      <h2 style="font-size: 18px; font-weight: 600; margin-bottom: 8px; color: #1d1d1f;">Session About to Expire</h2>
      <p style="font-size: 14px; color: #515154; margin-bottom: 24px; line-height: 1.6;">
        Your session will expire in 5 minutes due to inactivity. Click "Stay Signed In" to continue working.
      </p>
      <div style="display: flex; gap: 12px;">
        <button id="logout-btn" style="flex: 1; padding: 10px; border: 1px solid #e8e8ed; background: white; border-radius: 8px; cursor: pointer; font-weight: 500; color: #1d1d1f;">
          Sign Out
        </button>
        <button id="refresh-session-btn" style="flex: 1; padding: 10px; background: #0071e3; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500;">
          Stay Signed In
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('refresh-session-btn').addEventListener('click', () => {
      modal.remove();
      sessionWarningShown = false;
      lastActivityTime = Date.now();
    });

    // Add styles for animations
    if (!document.getElementById('session-animations')) {
      const style = document.createElement('style');
      style.id = 'session-animations';
      style.textContent = `
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * Show session expired modal
   */
  function showSessionExpiredModal() {
    const modal = document.createElement('div');
    modal.id = 'session-expired-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background: white;
      border-radius: 12px;
      padding: 32px;
      max-width: 400px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      text-align: center;
    `;

    content.innerHTML = `
      <svg style="width: 48px; height: 48px; color: #ff3b30; margin-bottom: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M12 8v4M12 16h.01"></path>
      </svg>
      <h2 style="font-size: 18px; font-weight: 600; margin-bottom: 8px; color: #1d1d1f;">Session Expired</h2>
      <p style="font-size: 14px; color: #515154; margin-bottom: 24px; line-height: 1.6;">
        Your session has expired. Please sign in again to continue.
      </p>
      <button id="redirect-login-btn" style="width: 100%; padding: 10px; background: #0071e3; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500;">
        Go to Login
      </button>
    `;

    document.body.appendChild(modal);

    document.getElementById('redirect-login-btn').addEventListener('click', () => {
      window.location.href = 'login.html';
    });
  }

  /**
   * Logout
   */
  async function logout() {
    try {
      await fetch('/backend/api/logout.php', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    }
    window.location.href = 'login.html';
  }

  /**
   * Initialize session monitoring
   */
  async function init() {
    // Check session on page load
    const isLoggedIn = await checkSession();
    if (!isLoggedIn) {
      window.location.href = 'login.html';
      return;
    }

    // Track user activity
    ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(event => {
      document.addEventListener(event, () => {
        lastActivityTime = Date.now();
        sessionWarningShown = false;
      }, true);
    });

    // Check session periodically
    setInterval(async () => {
      const elapsed = Date.now() - lastActivityTime;
      const isLoggedIn = await checkSession();

      if (!isLoggedIn) {
        window.location.href = 'login.html';
        return;
      }

      // Show warning if session about to expire
      if (elapsed > (SESSION_TIMEOUT - SESSION_TIMEOUT_WARN) && !sessionWarningShown) {
        showSessionWarningModal();
      }
    }, SESSION_CHECK_INTERVAL);
  }

  // Start monitoring when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose logout for global access
  window.doctrackLogout = logout;
})();

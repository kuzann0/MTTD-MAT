import React, { useState, useEffect, useRef } from 'react';

// ============================================================
// Styles (injected into document head)
// ============================================================
const Styles = () => (
  <style>{`
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --font: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;
      --c-label:      #1d1d1f;
      --c-secondary:  #6e6e73;
      --c-tertiary:   #86868b;
      --c-body:       #424245;
      --c-bg:         #f5f5f7;
      --c-card:       #ffffff;
      --c-accent:     #007aff;
      --c-danger:     #ff3b30;
      --c-success:    #34c759;
      --c-input-bg:   #f5f5f7;
      --c-input-bdr:  rgba(0,0,0,0.14);
      --shadow-card:  0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.06);
      --shadow-hov:   0 4px 18px rgba(0,0,0,0.07), 0 0 0 0.5px rgba(0,0,0,0.09);
      --shadow-modal: 0 24px 64px rgba(0,0,0,0.14), 0 0 0 0.5px rgba(0,0,0,0.08);
      --r-card:       14px;
      --r-prev:       20px;
      --spring:       cubic-bezier(0.2, 0.9, 0.4, 1.1);
      --ease-out:     cubic-bezier(0.23, 1, 0.32, 1);
    }

    html[data-theme="dark"] {
      --c-label:      #f5f5f7;
      --c-secondary:  #98989d;
      --c-tertiary:   #636366;
      --c-body:       #aeaeb2;
      --c-bg:         #101010;
      --c-card:       #1c1c1e;
      --c-input-bg:   #1c1c1e;
      --c-input-bdr:  rgba(255,255,255,0.12);
      --shadow-card:  0 1px 3px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(255,255,255,0.07);
      --shadow-hov:   0 4px 18px rgba(0,0,0,0.45), 0 0 0 0.5px rgba(255,255,255,0.11);
      --shadow-modal: 0 24px 64px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(255,255,255,0.09);
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
    }

    html, body { height: 100%; }
    body {
      font-family: var(--font);
      font-feature-settings: 'pnum' on, 'lnum' on;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
      background: var(--c-bg);
      color: var(--c-label);
      line-height: 1.5;
      transition: background 0.28s var(--ease-out), color 0.28s var(--ease-out);
    }

    .dt-theme-toggle {
      position: fixed; top: 20px; right: 20px; z-index: 200;
      width: 40px; height: 40px; border-radius: 50%;
      border: 0.5px solid var(--c-input-bdr);
      background: var(--c-card);
      box-shadow: var(--shadow-card);
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--c-secondary);
      transition: background 0.22s var(--ease-out), box-shadow 0.22s var(--ease-out),
                  transform 0.18s var(--spring), color 0.18s ease;
    }
    .dt-theme-toggle:hover { box-shadow: var(--shadow-hov); color: var(--c-accent); transform: scale(1.08); }
    .dt-theme-toggle:active { transform: scale(0.94); }
    .dt-theme-toggle svg { display: block; }

    .dt-login-root {
      min-height: 100vh;
      display: flex; align-items: center; justify-content: center;
      padding: 24px;
      background: var(--c-bg);
      position: relative;
      transition: background 0.28s var(--ease-out);
    }
    .dt-login-root::before {
      content: '';
      position: fixed; inset: 0;
      background-image: radial-gradient(circle, rgba(0,0,0,0.045) 1px, transparent 1px);
      background-size: 28px 28px;
      pointer-events: none;
      z-index: 0;
      transition: background-image 0.28s ease;
    }
    html[data-theme="dark"] .dt-login-root::before {
      background-image: radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px);
    }

    .dt-login-wrapper { width: 100%; max-width: 400px; position: relative; z-index: 1; }

    .dt-brand { text-align: center; margin-bottom: 28px; }
    .dt-logo-mark {
      width: 58px; height: 58px; border-radius: 16px;
      background: var(--c-accent);
      display: inline-flex; align-items: center; justify-content: center;
      margin-bottom: 14px;
      box-shadow: 0 6px 20px rgba(0,122,255,0.30);
      transition: box-shadow 0.22s var(--ease-out);
    }
    .dt-brand h1 { font-size: 1.6rem; font-weight: 700; letter-spacing: -0.55px; color: var(--c-label); }
    .dt-brand p { font-size: 0.82rem; color: var(--c-secondary); margin-top: 4px; }

    .dt-card {
      background: var(--c-card);
      border-radius: 20px;
      box-shadow: var(--shadow-modal);
      padding: 32px 28px;
      outline: 0.5px solid var(--c-input-bdr);
      outline-offset: -0.5px;
      transition: background 0.28s var(--ease-out), box-shadow 0.28s var(--ease-out), outline-color 0.28s ease;
    }

    .dt-tabs {
      display: flex; background: rgba(0,0,0,0.05); border-radius: 10px;
      padding: 3px; margin-bottom: 24px; gap: 2px;
    }
    html[data-theme="dark"] .dt-tabs { background: rgba(255,255,255,0.06); }
    .dt-tab {
      flex: 1; padding: 7px; border: none; background: none; border-radius: 8px;
      font-family: var(--font); font-size: 0.82rem; font-weight: 500;
      color: var(--c-secondary); cursor: pointer; transition: all 0.18s ease;
    }
    .dt-tab.active {
      background: var(--c-card); color: var(--c-label);
      box-shadow: 0 1px 4px rgba(0,0,0,0.10);
    }

    .dt-field { margin-bottom: 16px; }
    .dt-label {
      display: flex; align-items: center; justify-content: space-between;
      font-size: 0.78rem; font-weight: 500; color: var(--c-secondary);
      margin-bottom: 6px; letter-spacing: -0.1px;
    }
    .dt-label-ok { font-size: 0.7rem; color: var(--c-success); font-weight: 600; }
    .dt-input-wrap { position: relative; }
    .dt-input-icon {
      position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
      color: var(--c-tertiary); pointer-events: none; display: flex; align-items: center;
    }
    .dt-input {
      width: 100%; padding: 10px 12px 10px 38px;
      border: 0.5px solid var(--c-input-bdr); border-radius: var(--r-card);
      background: var(--c-input-bg); color: var(--c-label); font-family: var(--font);
      font-size: 0.88rem; outline: none;
      transition: border-color 0.16s ease, box-shadow 0.16s ease, background 0.22s ease, color 0.22s ease;
    }
    .dt-input::placeholder { color: var(--c-tertiary); }
    .dt-input:focus { border-color: var(--c-accent); box-shadow: 0 0 0 3px rgba(0,122,255,0.12); }
    .dt-input.error { border-color: var(--c-danger); box-shadow: 0 0 0 3px rgba(255,59,48,0.10); }
    .dt-input.ok    { border-color: var(--c-success); }
    .dt-pw-right {
      position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
      border: none; background: none; cursor: pointer; color: var(--c-tertiary);
      display: flex; align-items: center; padding: 0;
    }
    .dt-pw-right:hover { color: var(--c-secondary); }

    .dt-field-error {
      font-size: 0.74rem; color: var(--c-danger); margin-top: 5px;
      display: flex; align-items: center; gap: 4px; min-height: 18px;
    }

    .dt-pw-bars { display: flex; gap: 4px; margin-top: 7px; }
    .dt-pw-bar {
      flex: 1; height: 3px; border-radius: 2px;
      background: rgba(0,0,0,0.08);
    }
    html[data-theme="dark"] .dt-pw-bar { background: rgba(255,255,255,0.08); }
    .dt-pw-bar.weak   { background: #ff3b30; }
    .dt-pw-bar.fair   { background: #ff9500; }
    .dt-pw-bar.good   { background: #007aff; }
    .dt-pw-bar.strong { background: #34c759; }

    .dt-form-error {
      padding: 10px 14px; border-radius: 10px;
      background: rgba(255,59,48,0.08); border: 0.5px solid rgba(255,59,48,0.25);
      font-size: 0.8rem; color: var(--c-danger); margin-bottom: 16px;
      display: flex; align-items: center; gap: 8px;
      animation: shake 0.38s var(--spring);
    }
    @keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-5px)} 40%{transform:translateX(5px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }

    .dt-btn-primary {
      width: 100%; padding: 11px; border: none; border-radius: var(--r-card);
      background: var(--c-accent); color: #fff; font-family: var(--font);
      font-size: 0.9rem; font-weight: 600; cursor: pointer;
      transition: opacity 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;
      margin-top: 8px; display: flex; align-items: center; justify-content: center; gap: 8px;
      box-shadow: 0 2px 10px rgba(0,122,255,0.22);
    }
    .dt-btn-primary:hover:not(:disabled) { opacity: 0.88; box-shadow: 0 4px 16px rgba(0,122,255,0.30); }
    .dt-btn-primary:active:not(:disabled) { transform: scale(0.98); }
    .dt-btn-primary:disabled { opacity: 0.55; cursor: not-allowed; box-shadow: none; }
    .dt-spinner {
      width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.35);
      border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .dt-divider {
      text-align: center; font-size: 0.74rem; color: var(--c-tertiary);
      margin: 20px 0; position: relative;
    }
    .dt-divider::before, .dt-divider::after {
      content:''; position:absolute; top:50%; width:38%; height:0.5px;
      background: var(--c-input-bdr);
    }
    .dt-divider::before{left:0;} .dt-divider::after{right:0;}

    .dt-oauth-list { display: flex; flex-direction: column; gap: 10px; }
    .dt-btn-oauth {
      width: 100%; padding: 10px 14px;
      border: 0.5px solid var(--c-input-bdr); border-radius: var(--r-card);
      background: var(--c-card); color: var(--c-label); font-family: var(--font);
      font-size: 0.85rem; font-weight: 500; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 10px;
      transition: background 0.15s ease, transform 0.1s ease, border-color 0.15s ease;
    }
    .dt-btn-oauth:hover { background: rgba(0,0,0,0.03); border-color: rgba(0,0,0,0.18); }
    html[data-theme="dark"] .dt-btn-oauth:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.16); }
    .dt-btn-oauth:active { transform: scale(0.98); }

    .dt-demo-section {
      margin-top: 20px; padding-top: 20px;
      border-top: 0.5px solid var(--c-input-bdr);
    }
    .dt-demo-label {
      font-size: 0.69rem; font-weight: 600; color: var(--c-tertiary); text-align: center;
      text-transform: uppercase; letter-spacing: 0.55px; margin-bottom: 10px;
    }
    .dt-demo-pills { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
    .dt-demo-pill {
      padding: 5px 13px; border-radius: 20px;
      border: 0.5px solid rgba(0,122,255,0.26); background: rgba(0,122,255,0.07);
      color: var(--c-accent); font-size: 0.71rem; font-weight: 600; cursor: pointer;
      text-transform: uppercase; letter-spacing: 0.3px;
      transition: background 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
    }
    .dt-demo-pill:hover { background: rgba(0,122,255,0.13); border-color: rgba(0,122,255,0.4); }
    .dt-demo-pill:active { transform: scale(0.96); }

    .dt-creds-hint {
      margin-top: 14px; padding: 11px 14px; border-radius: 10px;
      background: rgba(0,122,255,0.06); border: 0.5px solid rgba(0,122,255,0.18);
      font-size: 0.75rem; color: var(--c-secondary); line-height: 1.6;
    }
    .dt-creds-hint strong {
      display: block; font-weight: 600; color: var(--c-accent); margin-bottom: 4px;
      font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.3px;
    }
    .dt-creds-hint code {
      font-family: "SF Mono","Fira Code",monospace; font-size: 0.8rem;
      background: rgba(0,122,255,0.08); padding: 1px 5px; border-radius: 4px; color: var(--c-accent);
    }

    .dt-footer {
      text-align: center; margin-top: 20px; font-size: 0.74rem;
      color: var(--c-tertiary); line-height: 1.7;
    }
    .dt-footer a { color: var(--c-accent); text-decoration: none; }
    .dt-footer a:hover { text-decoration: underline; }

    .dt-success-overlay {
      position: fixed; inset: 0; z-index: 500;
      background: var(--c-bg);
      display: none; flex-direction: column;
      align-items: center; justify-content: center; gap: 14px;
      animation: fade-in 0.3s var(--ease-out);
    }
    .dt-success-overlay.show { display: flex; }
    @keyframes fade-in { from{opacity:0} to{opacity:1} }
    .dt-success-icon {
      width: 64px; height: 64px; border-radius: 50%;
      background: rgba(52,199,89,0.12); display: flex; align-items: center; justify-content: center;
      animation: pop-in 0.4s var(--spring);
    }
    @keyframes pop-in { from{transform:scale(0.5);opacity:0} to{transform:scale(1);opacity:1} }
    .dt-success-title { font-size: 1.1rem; font-weight: 600; color: var(--c-label); letter-spacing: -0.3px; }
    .dt-success-sub   { font-size: 0.82rem; color: var(--c-secondary); }
    .dt-success-bar {
      width: 200px; height: 3px; border-radius: 2px;
      background: rgba(0,0,0,0.07); overflow: hidden; margin-top: 4px;
    }
    html[data-theme="dark"] .dt-success-bar { background: rgba(255,255,255,0.08); }
    .dt-success-bar-fill {
      height: 100%; background: var(--c-success); border-radius: 2px;
      animation: progress-fill 1.8s var(--ease-out) forwards;
    }
    @keyframes progress-fill { from{width:0%} to{width:100%} }
  `}</style>
);




// ============================================================
// Mock database and helpers (unchanged)
// ============================================================
const MOCK_DB = Object.freeze([
  { username: 'superadmin', password: 'Vault@2026!', role: 'superadmin', name: 'Super Admin' },
  { username: 'admin.user', password: 'Admin@Pass1', role: 'admin', name: 'Admin User' },
  { username: 'jane.doe', password: 'Jane@Doe99', role: 'employee', name: 'Jane Doe' },
  { username: 'john.doe', password: 'Valid@123', role: 'employee', name: 'John Doe' },
  { username: 'sarah.chen', password: 'Sarah#Eng1', role: 'admin', name: 'Sarah Chen' },
]);

const RE_UPPER = /[A-Z]/;
const RE_SPECIAL = /[!@#$%^&*()\-_=+[\]{};':"\\|,.<>/?]/;

const validateUsername = (v) => {
  const s = v.trim();
  if (!s) return 'Username is required.';
  if (s.length < 2) return 'Username must be at least 2 characters.';
  return null;
};

const validatePassword = (v) => {
  if (!v) return 'Password is required.';
  if (v.length < 8) return 'Password must be at least 8 characters.';
  if (!RE_UPPER.test(v)) return 'Must contain at least one uppercase letter (A–Z).';
  if (!RE_SPECIAL.test(v)) return 'Must contain at least one special character (!@#$%^&*…).';
  return null;
};

const calcStrength = (pw) => {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (RE_UPPER.test(pw)) s++;
  if (RE_SPECIAL.test(pw)) s++;
  return Math.min(s, 4);
};

const STRENGTH_META = [
  { label: '', cls: '', color: 'var(--c-tertiary)' },
  { label: 'Weak', cls: 'weak', color: '#ff3b30' },
  { label: 'Fair', cls: 'fair', color: '#ff9500' },
  { label: 'Good', cls: 'good', color: '#007aff' },
  { label: 'Strong', cls: 'strong', color: '#34c759' },
];

const authenticateUser = (rawUsername, rawPassword) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const username = rawUsername.trim().toLowerCase();
      const record = MOCK_DB.find(r => r.username.toLowerCase() === username);
      if (!record) resolve({ ok: false, code: 'USER_NOT_FOUND' });
      else if (record.password !== rawPassword) resolve({ ok: false, code: 'WRONG_PASSWORD' });
      else resolve({ ok: true, user: { username: record.username, name: record.name, role: record.role } });
    }, 640);
  });
};

// ============================================================
// Main Component – now accepts theme props
// ============================================================
const DocTrackLogin = ({ onLoginSuccess, theme, onToggleTheme }) => {
  // UI state (no theme state inside)
  const [activeTab, setActiveTab] = useState('credentials');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [successUser, setSuccessUser] = useState(null);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [successExtraMessage, setSuccessExtraMessage] = useState('');
  const successTimeoutRef = useRef(null);

  // Derived validation state
  const usernameError = usernameTouched ? validateUsername(username) : null;
  const passwordError = passwordTouched ? validatePassword(password) : null;
  const isUsernameValid = username && !validateUsername(username);
  const passwordStrength = password ? calcStrength(password) : 0;
  const strengthMeta = STRENGTH_META[passwordStrength];

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    };
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFormError('');
  };

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
    if (formError) setFormError('');
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (formError) setFormError('');
  };

  const handleUsernameBlur = () => setUsernameTouched(true);
  const handlePasswordBlur = () => setPasswordTouched(true);
  const togglePasswordVisibility = () => setShowPassword(prev => !prev);

  const quickFill = (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setUsernameTouched(true);
    setPasswordTouched(true);
    setActiveTab('credentials');
    setFormError('');
  };

  const handleOAuthClick = (provider) => {
    alert(`OAuth with ${provider} would redirect to your IdP.\nFor demo, use the credential form.`);
  };

    const showSuccess = (user) => {
    setSuccessUser(user);
    setShowSuccessOverlay(true);
    
    if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    successTimeoutRef.current = setTimeout(() => {
        if (onLoginSuccess) {
        onLoginSuccess(user);
        }
    }, 1500);
    };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUsernameTouched(true);
    setPasswordTouched(true);

    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    if (uErr || pErr) return;

    setLoading(true);
    setFormError('');

    try {
      const result = await authenticateUser(username, password);
      if (result.ok) {
        localStorage.setItem('doctrack_session', JSON.stringify({ user: result.user, loginAt: Date.now() }));
        showSuccess(result.user);
      } else {
        const errorMsg = result.code === 'USER_NOT_FOUND'
          ? 'No account found with that username.'
          : 'Incorrect password. Please try again.';
        setFormError(errorMsg);
      }
    } catch {
      setFormError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const showUsernameOk = usernameTouched && isUsernameValid && username;

  return (
    <>
      <Styles />
      {/* Theme toggle button – uses props from App */}
      <button className="dt-theme-toggle" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
        {theme === 'light' ? (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M13.5 10A6 6 0 016 2.5a6 6 0 100 11 6.02 6.02 0 007.5-3.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
            <circle cx="8.5" cy="8.5" r="3" stroke="currentColor" strokeWidth="1.3" />
            <path d="M8.5 1.5v2M8.5 13.5v2M1.5 8.5h2M13.5 8.5h2M3.7 3.7l1.4 1.4M11.9 11.9l1.4 1.4M3.7 13.3l1.4-1.4M11.9 5.1l1.4-1.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {/* Success overlay */}
      <div className={`dt-success-overlay ${showSuccessOverlay ? 'show' : ''}`} role="status" aria-live="polite">
        <div className="dt-success-icon">
          <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
            <circle cx="26" cy="26" r="24" stroke="#34c759" strokeWidth="2" />
            <path d="M16 26l7 7 13-14" stroke="#34c759" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="dt-success-title">
          {successUser ? `Welcome back, ${successUser.name.split(' ')[0]}.` : 'Welcome back.'}
        </div>
        <div className="dt-success-sub">
          {successUser ? `Signing you in as ${successUser.role}…` : 'Redirecting to DocTrack…'}
        </div>
        <div className="dt-success-bar"><div className="dt-success-bar-fill"></div></div>
        {successExtraMessage && (
          <p style={{ fontSize: '0.78rem', color: 'var(--c-tertiary)', marginTop: '6px' }}>{successExtraMessage}</p>
        )}
      </div>

      {/* Login form UI (unchanged) */}
      <div className="dt-login-root" role="main">
        <div className="dt-login-wrapper">
          <div className="dt-brand">
            <div className="dt-logo-mark" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect x="5" y="3" width="13" height="17" rx="2.5" fill="rgba(255,255,255,0.3)" />
                <rect x="10" y="8" width="13" height="17" rx="2.5" fill="white" />
                <path d="M14 13h5M14 16h5M14 19h3" stroke="rgba(0,122,255,0.65)" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </div>
            <h1>DocTrack</h1>
            <p>Secure document management</p>
          </div>

          <div className="dt-card">
            <div className="dt-tabs" role="tablist" aria-label="Login method">
              <button
                className={`dt-tab ${activeTab === 'credentials' ? 'active' : ''}`}
                onClick={() => handleTabChange('credentials')}
              >
                Sign In
              </button>
              <button
                className={`dt-tab ${activeTab === 'oauth' ? 'active' : ''}`}
                onClick={() => handleTabChange('oauth')}
              >
                Single Sign-On
              </button>
            </div>

            {activeTab === 'credentials' && (
              <form onSubmit={handleSubmit} noValidate>
                {formError && (
                  <div className="dt-form-error" role="alert">
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M6.5 4v3M6.5 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    <span>{formError}</span>
                  </div>
                )}
                <div className="dt-field">
                  <label htmlFor="dt-username" className="dt-label">
                    Username {showUsernameOk && <span className="dt-label-ok">✓ OK</span>}
                  </label>
                  <div className="dt-input-wrap">
                    <span className="dt-input-icon">
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                        <circle cx="7.5" cy="5" r="3" stroke="currentColor" strokeWidth="1.3" />
                        <path d="M2 13c0-2.8 2.46-4.5 5.5-4.5S13 10.2 13 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                      </svg>
                    </span>
                    <input
                      id="dt-username"
                      className={`dt-input ${usernameError ? 'error' : (usernameTouched && isUsernameValid ? 'ok' : '')}`}
                      type="text"
                      autoComplete="username"
                      placeholder="e.g. john.doe"
                      value={username}
                      onChange={handleUsernameChange}
                      onBlur={handleUsernameBlur}
                    />
                  </div>
                  <div className="dt-field-error">
                    {usernameError && (
                      <>
                        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                          <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                          <path d="M6.5 4v3M6.5 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                        </svg>
                        {usernameError}
                      </>
                    )}
                  </div>
                </div>

                <div className="dt-field">
                  <label htmlFor="dt-password" className="dt-label">
                    Password {password && <span style={{ fontSize: '0.7rem', fontWeight: 600, color: strengthMeta.color }}>{strengthMeta.label}</span>}
                  </label>
                  <div className="dt-input-wrap">
                    <span className="dt-input-icon">
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                        <rect x="3" y="6.5" width="9" height="7" rx="2" stroke="currentColor" strokeWidth="1.3" />
                        <path d="M5 6.5V4.5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.3" />
                        <circle cx="7.5" cy="10" r="1" fill="currentColor" />
                      </svg>
                    </span>
                    <input
                      id="dt-password"
                      className={`dt-input ${passwordError ? 'error' : (passwordTouched && !validatePassword(password) ? 'ok' : '')}`}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Min 8 chars, uppercase, symbol"
                      style={{ paddingRight: '38px' }}
                      value={password}
                      onChange={handlePasswordChange}
                      onBlur={handlePasswordBlur}
                    />
                    <button type="button" className="dt-pw-right" onClick={togglePasswordVisibility}>
                      {!showPassword ? (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <ellipse cx="8" cy="8" rx="6.5" ry="4" stroke="currentColor" strokeWidth="1.3" />
                          <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M1 1l14 14M6.5 6.62A2 2 0 0010.5 9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                          <path d="M4.22 4.3C2.6 5.3 1.5 7 1.5 7s2.5 4 6.5 4c1.18 0 2.24-.32 3.13-.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                          <path d="M10.5 3.5C12.1 4.5 14.5 7 14.5 7s-.8 1.3-2 2.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {password && (
                    <div className="dt-pw-bars">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className={`dt-pw-bar ${i <= passwordStrength ? strengthMeta.cls : ''}`}></div>
                      ))}
                    </div>
                  )}
                  <div className="dt-field-error">
                    {passwordError && (
                      <>
                        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                          <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                          <path d="M6.5 4v3M6.5 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                        </svg>
                        {passwordError}
                      </>
                    )}
                  </div>
                </div>

                <button type="submit" className="dt-btn-primary" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="dt-spinner"></span> Verifying…
                    </>
                  ) : (
                    'Sign In to DocTrack'
                  )}
                </button>

                <div className="dt-creds-hint">
                  <strong>Password requirements</strong> 8+ characters · one uppercase (A–Z) · one special symbol (!@#$%^&*)<br />
                  Demo: <code>john.doe</code> / <code>Valid@123</code>
                </div>
              </form>
            )}

            {activeTab === 'oauth' && (
              <div>
                <div className="dt-oauth-list">
                  <button className="dt-btn-oauth" onClick={() => handleOAuthClick('Google')}>
                    <svg width="18" height="18" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Continue with Google
                  </button>
                  <button className="dt-btn-oauth" onClick={() => handleOAuthClick('Microsoft')}>
                    <svg width="18" height="18" viewBox="0 0 24 24">
                      <rect x="1" y="1" width="10" height="10" fill="#F25022" />
                      <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
                      <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
                      <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
                    </svg>
                    Continue with Microsoft
                  </button>
                  <button className="dt-btn-oauth" onClick={() => handleOAuthClick('GitHub')}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                    Continue with GitHub
                  </button>
                </div>
                <p style={{ fontSize: '0.74rem', color: 'var(--c-tertiary)', textAlign: 'center', marginTop: '14px' }}>
                  SSO connects to your organization's identity provider.<br />
                  <a href="#" onClick={(e) => e.preventDefault()} style={{ color: 'var(--c-accent)' }}>Configure SAML / OIDC →</a>
                </p>
              </div>
            )}

            <div className="dt-demo-section">
              <p className="dt-demo-label">Quick demo access</p>
              <div className="dt-demo-pills">
                <button className="dt-demo-pill" onClick={() => quickFill('superadmin', 'Vault@2026!')}>Superadmin</button>
                <button className="dt-demo-pill" onClick={() => quickFill('admin.user', 'Admin@Pass1')}>Admin</button>
                <button className="dt-demo-pill" onClick={() => quickFill('jane.doe', 'Jane@Doe99')}>Employee</button>
              </div>
            </div>
          </div>

          <p className="dt-footer">
            <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a> · <a href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a><br />
            DocTrack v2.1 · phpMyAdmin connected
          </p>
        </div>
      </div>
    </>
  );
};

export default DocTrackLogin;
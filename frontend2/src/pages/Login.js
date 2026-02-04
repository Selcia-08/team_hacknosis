import { useState } from 'react';
import './Login.css';

const Login = ({ onLogin }) => {
  // SINGLE BOOLEAN FOR MODE
  const [isRegister, setIsRegister] = useState(false);

  // LOGIN FORM STATE
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // REGISTER FORM STATE
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');

  // LOADING STATE
  const [isLoading, setIsLoading] = useState(false);

  console.log('Auth mode:', isRegister);
  console.log('Form data - email:', isRegister ? regEmail : loginEmail);

  // ==================
  // VALIDATION
  // ==================

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validateLoginForm = () => {
    if (!loginEmail.trim()) {
      setLoginError('Email is required');
      return false;
    }
    if (!validateEmail(loginEmail)) {
      setLoginError('Please enter a valid email');
      return false;
    }
    if (!loginPassword.trim()) {
      setLoginError('Password is required');
      return false;
    }
    if (loginPassword.length < 6) {
      setLoginError('Password must be at least 6 characters');
      return false;
    }
    setLoginError('');
    return true;
  };

  const validateRegisterForm = () => {
    if (!regUsername.trim()) {
      setRegError('Username is required');
      return false;
    }
    if (regUsername.length < 3) {
      setRegError('Username must be at least 3 characters');
      return false;
    }
    if (!regEmail.trim()) {
      setRegError('Email is required');
      return false;
    }
    if (!validateEmail(regEmail)) {
      setRegError('Please enter a valid email');
      return false;
    }
    if (!regPassword.trim()) {
      setRegError('Password is required');
      return false;
    }
    if (regPassword.length < 6) {
      setRegError('Password must be at least 6 characters');
      return false;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match');
      return false;
    }
    setRegError('');
    return true;
  };

  // ==================
  // HANDLERS
  // ==================

  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    if (!validateLoginForm()) return;

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      onLogin({
        name: 'Dispatch Admin',
        email: loginEmail,
        username: loginEmail.split('@')[0],
      });
    } catch (error) {
      setLoginError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    if (!validateRegisterForm()) return;

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      onLogin({
        name: regUsername,
        email: regEmail,
        username: regUsername,
      });
    } catch (error) {
      setRegError('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ==================
  // RENDER
  // ==================

  return (
    <div className="page-wrapper">
      <div className="auth-card">
        {/* LEFT PANEL - Welcome */}
        <div className="welcome-panel" style={{ transform: `translateX(${isRegister ? 100 : 0}%)` }}>
          <div className="panel-content">
            <h2 className="panel-title">WELCOME BACK!</h2>
            <p className="panel-subtitle">Manage dispatch operations with precision</p>
            <div className="panel-decoration"></div>
          </div>
        </div>

        {/* RIGHT PANEL - Forms */}
        <div className="form-panel" style={{ transform: `translateX(${isRegister ? -100 : 0}%)` }}>
          {/* LOGIN FORM */}
          <form onSubmit={handleLoginSubmit} className="auth-form">
            <div className="form-header">
              <h3 className="form-title">Login</h3>
              <p className="form-subtitle">Access your dispatch dashboard</p>
            </div>

            {loginError && <div className="error-message">{loginError}</div>}

            <div className="form-group">
              <label className="input-label">Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="Enter your email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="input-label">Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <button type="submit" className="auth-button" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            <div className="form-footer">
              <span className="footer-text">Don't have an account? </span>
              <button
                type="button"
                className="toggle-button"
                onClick={() => {
                  setIsRegister(true);
                  setLoginError('');
                  setRegError('');
                }}
                disabled={isLoading}
              >
                Sign up
              </button>
            </div>
          </form>

          {/* REGISTER FORM */}
          <form onSubmit={handleRegisterSubmit} className="auth-form">
            <div className="form-header">
              <h3 className="form-title">Register</h3>
              <p className="form-subtitle">Create your operator account</p>
            </div>

            {regError && <div className="error-message">{regError}</div>}

            <div className="form-group">
              <label className="input-label">Username</label>
              <input
                type="text"
                className="input-field"
                placeholder="Choose a username"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="input-label">Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="Enter your email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="input-label">Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Create a password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="input-label">Confirm Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Confirm your password"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <button type="submit" className="auth-button" disabled={isLoading}>
              {isLoading ? 'Registering...' : 'Register'}
            </button>

            <div className="form-footer">
              <span className="footer-text">Already have an account? </span>
              <button
                type="button"
                className="toggle-button"
                onClick={() => {
                  setIsRegister(false);
                  setLoginError('');
                  setRegError('');
                }}
                disabled={isLoading}
              >
                Login
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* BACKGROUND DECORATIONS */}
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
    </div>
  );
};

export default Login;

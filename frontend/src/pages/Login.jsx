import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please provide both username and password.');
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Login failed.');
        return;
      }
      localStorage.setItem('goodbank_token', data.token);
      navigate('/dashboard');
    } catch (caught) {
      setError('Unable to connect to the server.');
    }
  };

  return (
    <div className="page-shell">
      <div className="card" style={{ maxWidth: '520px', margin: '40px auto' }}>
        <h1 className="section-title">Good Bank Login</h1>
        <p>Secure access with masked password input and validation.</p>
        <form onSubmit={handleLogin}>
          <div className="field-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
            />
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
              <button
                type="button"
                className="secondary"
                style={{ position: 'absolute', right: 10, top: 10 }}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="page-actions">
            <button type="submit" className="primary">Login</button>
            <button type="button" className="secondary" onClick={() => navigate('/reset-password')}>
              Forgot Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;

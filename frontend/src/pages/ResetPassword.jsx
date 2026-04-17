import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ResetPassword = () => {
  const [username, setUsername] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [requestedToken, setRequestedToken] = useState('');
  const navigate = useNavigate();

  const requestReset = async () => {
    setError('');
    setMessage('');
    if (!username.trim()) {
      setError('Enter your username first.');
      return;
    }
    const response = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || 'Unable to create reset token.');
      return;
    }
    setRequestedToken(data.resetToken);
    setMessage('Reset token generated. Copy it into the field below.');
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!username.trim() || !token.trim() || !newPassword) {
      setError('All fields are required.');
      return;
    }
    const response = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, resetToken: token, newPassword })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || 'Unable to reset password.');
      return;
    }
    setMessage(data.message);
  };

  return (
    <div className="page-shell">
      <div className="card" style={{ maxWidth: '560px', margin: '40px auto' }}>
        <h1 className="section-title">Forgot / Reset Password</h1>
        <p>Request a reset token and use it to set a new password for Good Bank.</p>

        <div className="field-group">
          <label>Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Account username" />
        </div>

        <div className="page-actions">
          <button className="primary" type="button" onClick={requestReset}>Request Reset Token</button>
          <button className="secondary" type="button" onClick={() => navigate('/login')}>Back to Login</button>
        </div>

        {requestedToken && (
          <div className="alert">
            Demo token: <strong>{requestedToken}</strong>
          </div>
        )}

        <form onSubmit={handleReset} style={{ marginTop: '24px' }}>
          <div className="field-group">
            <label>Reset Token</label>
            <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste reset token" />
          </div>
          <div className="field-group">
            <label>New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Create new password" />
          </div>
          {error && <div className="form-error">{error}</div>}
          {message && <div className="alert">{message}</div>}
          <div className="page-actions">
            <button className="primary" type="submit">Reset Password</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;

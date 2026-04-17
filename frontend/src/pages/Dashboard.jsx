import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const getToken = () => localStorage.getItem('goodbank_token');

const Dashboard = () => {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchBalance = async () => {
    setLoading(true);
    setError('');
    const response = await fetch('/api/transactions/summary', {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    if (!response.ok) {
      setError('Unable to load balance.');
      setLoading(false);
      return;
    }
    const data = await response.json();
    setBalance(data.current_balance ?? 0);
    setLoading(false);
  };

  useEffect(() => {
    fetchBalance();
    const onKeyDown = (event) => {
      if (event.key.toLowerCase() === 'c') navigate('/credit');
      if (event.key.toLowerCase() === 'd') navigate('/debit');
      if (event.key.toLowerCase() === 'y') navigate('/history');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('goodbank_token');
    navigate('/login');
  };

  return (
    <div className="page-shell">
      <div className="card">
        <div className="sticky-bar">
          <div>
            <p style={{ margin: 0, color: '#94a3b8', fontWeight: 600 }}>Welcome to Good Bank</p>
            <h2 className="section-title" style={{ margin: 0 }}>Balance Dashboard</h2>
          </div>
          <div className={`balance-pill ${balance > 0 ? 'balance-positive' : 'balance-zero'}`}>
            {loading ? 'Loading...' : `Balance: $${balance.toFixed(2)}`}
          </div>
        </div>

        <div className="nav-row">
          <button className="secondary" onClick={() => navigate('/credit')}>Credit</button>
          <button className="secondary" onClick={() => navigate('/debit')}>Debit</button>
          <button className="secondary" onClick={() => navigate('/history')}>Transaction History</button>
          <button className="secondary" onClick={() => navigate('/deposit')}>Create Deposit</button>
          <button className="danger" onClick={handleLogout}>Exit</button>
        </div>

        <div className="actions-grid" style={{ marginTop: '24px' }}>
          <div className="action-card">
            <h3>Fast Balance Feedback</h3>
            <p>Balance is updated in real time and color-coded for immediate clarity.</p>
          </div>
          <div className="action-card">
            <h3>Keyboard Shortcuts</h3>
            <p>Press C for Credit, D for Debit, Y for Transaction History.</p>
          </div>
          <div className="action-card">
            <h3>Secure Session</h3>
            <p>Logout is a single click away with the Exit button on every screen.</p>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}
      </div>
    </div>
  );
};

export default Dashboard;

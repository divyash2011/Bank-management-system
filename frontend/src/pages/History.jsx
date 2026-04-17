import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const getToken = () => localStorage.getItem('goodbank_token');

const History = () => {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      const response = await fetch('/api/transactions', {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Unable to load history.');
        return;
      }
      setHistory(data.history || []);
    };
    fetchHistory();
  }, []);

  return (
    <div className="page-shell">
      <div className="card">
        <div className="sticky-bar">
          <div>
            <p style={{ margin: 0, color: '#94a3b8', fontWeight: 600 }}>Good Bank</p>
            <h2 className="section-title" style={{ margin: 0 }}>Transaction History</h2>
          </div>
          <div className="tag">Sorted oldest to newest</div>
        </div>

        <div className="page-actions">
          <button className="secondary" onClick={() => navigate('/dashboard')}>Back</button>
          <button className="danger" onClick={() => { localStorage.removeItem('goodbank_token'); navigate('/login'); }}>Exit</button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Running Balance</th>
              </tr>
            </thead>
            <tbody>
              {history.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.date}</td>
                  <td>{entry.description || 'N/A'}</td>
                  <td>{entry.category || 'General'}</td>
                  <td>{entry.type}</td>
                  <td className={entry.type === 'credit' ? 'amount-credit' : 'amount-debit'}>
                    {entry.type === 'credit' ? '+' : '-'}${entry.amount.toFixed(2)}
                  </td>
                  <td>${entry.running_balance.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default History;

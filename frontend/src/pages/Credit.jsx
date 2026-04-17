import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const getToken = () => localStorage.getItem('goodbank_token');

const Credit = () => {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Salary');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError('Enter a valid amount greater than zero.');
      return;
    }

    const response = await fetch('/api/transactions/credit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ amount: numericAmount, date, description, category })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || 'Unable to save credit.');
      return;
    }
    setMessage('Credit confirmed. Redirecting to Dashboard...');
    setTimeout(() => navigate('/dashboard'), 1200);
  };

  return (
    <div className="page-shell">
      <div className="card" style={{ maxWidth: '640px', margin: '40px auto' }}>
        <h1 className="section-title">Credit Transaction</h1>
        <p>Enter amount, category, and date for positive account movement.</p>
        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label>Amount</label>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>
          <div className="field-group">
            <label>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field-group">
            <label>Description</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Salary, refund, bonus" />
          </div>
          <div className="field-group">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Salary</option>
              <option>Transfer</option>
              <option>Refund</option>
              <option>Other</option>
            </select>
          </div>
          {error && <div className="form-error">{error}</div>}
          {message && <div className="alert">{message}</div>}
          <div className="page-actions">
            <button className="primary" type="submit">Save Credit</button>
            <button className="secondary" type="button" onClick={() => navigate('/dashboard')}>Back</button>
            <button className="danger" type="button" onClick={() => { localStorage.removeItem('goodbank_token'); navigate('/login'); }}>Exit</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Credit;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const getToken = () => localStorage.getItem('goodbank_token');

const Deposit = () => {
  const [amount, setAmount] = useState('');
  const [tenureMonths, setTenureMonths] = useState('6');
  const [interestRate, setInterestRate] = useState('5.5');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Deposit');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError('Enter a valid deposit amount.');
      return;
    }

    const response = await fetch('/api/deposits', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        amount: numericAmount,
        tenureMonths: parseInt(tenureMonths, 10),
        interestRate: parseFloat(interestRate),
        startDate: date,
        description,
        category
      })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || 'Unable to create deposit.');
      return;
    }
    setMessage('Deposit created successfully and main balance debited. Redirecting...');
    setTimeout(() => navigate('/dashboard'), 1400);
  };

  return (
    <div className="page-shell">
      <div className="card" style={{ maxWidth: '640px', margin: '40px auto' }}>
        <h1 className="section-title">Create Deposit</h1>
        <p>Deposit is validated against your current balance and will debit the main account.</p>
        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label>Amount</label>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>
          <div className="field-group">
            <label>Tenure (months)</label>
            <input value={tenureMonths} onChange={(e) => setTenureMonths(e.target.value)} placeholder="6" />
          </div>
          <div className="field-group">
            <label>Interest Rate (%)</label>
            <input value={interestRate} onChange={(e) => setInterestRate(e.target.value)} placeholder="5.5" />
          </div>
          <div className="field-group">
            <label>Start Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field-group">
            <label>Description</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deposit for savings" />
          </div>
          <div className="field-group">
            <label>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Deposit</option>
              <option>Fixed Savings</option>
              <option>Certificates</option>
            </select>
          </div>
          {error && <div className="form-error">{error}</div>}
          {message && <div className="alert">{message}</div>}
          <div className="page-actions">
            <button className="primary" type="submit">Create Deposit</button>
            <button className="secondary" type="button" onClick={() => navigate('/dashboard')}>Back</button>
            <button className="danger" type="button" onClick={() => { localStorage.removeItem('goodbank_token'); navigate('/login'); }}>Exit</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Deposit;

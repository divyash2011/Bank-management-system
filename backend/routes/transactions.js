const express = require('express');
const db = require('../db');
const { authMiddleware } = require('./auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/summary', (req, res) => {
  db.get('SELECT current_balance FROM users WHERE id = ?', [req.userId], (err, row) => {
    if (err || !row) return res.status(500).json({ error: 'Unable to read balance.' });
    res.json({ current_balance: row.current_balance });
  });
});

router.get('/', (req, res) => {
  db.all(
    'SELECT id, type, amount, description, category, date, created_at FROM transactions WHERE user_id = ? ORDER BY date ASC, created_at ASC',
    [req.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Unable to load history.' });

      let runningBalance = 0;
      const history = rows.map((row) => {
        const signedAmount = row.type === 'credit' ? row.amount : -row.amount;
        runningBalance += signedAmount;
        return {
          id: row.id,
          type: row.type,
          amount: row.amount,
          description: row.description,
          category: row.category,
          date: row.date,
          running_balance: parseFloat(runningBalance.toFixed(2))
        };
      });
      res.json({ history });
    }
  );
});

const createTransaction = (type, data, callback) => {
  const timestamp = Date.now();
  db.run(
    'INSERT INTO transactions (user_id, type, amount, description, category, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.userId, type, data.amount, data.description, data.category, data.date, timestamp],
    callback
  );
};

router.post('/credit', (req, res) => {
  const { amount, date, description, category } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Credit amount must be greater than zero.' });
  if (!date) return res.status(400).json({ error: 'Date is required.' });

  createTransaction('credit', { userId: req.userId, amount, description, category, date }, (err) => {
    if (err) return res.status(500).json({ error: 'Unable to save credit.' });
    res.json({ message: 'Credit saved successfully.' });
  });
});

router.post('/debit', (req, res) => {
  const { amount, date, description, category } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Debit amount must be greater than zero.' });
  if (!date) return res.status(400).json({ error: 'Date is required.' });

  db.get('SELECT current_balance FROM users WHERE id = ?', [req.userId], (err, user) => {
    if (err || !user) return res.status(500).json({ error: 'Unable to validate balance.' });
    if (user.current_balance <= 0) {
      return res.status(400).json({ error: 'Cannot debit when your balance is zero.' });
    }
    if (amount > user.current_balance) {
      return res.status(400).json({ error: 'Amount exceeds current balance.' });
    }

    createTransaction('debit', { userId: req.userId, amount, description, category, date }, (txErr) => {
      if (txErr) return res.status(500).json({ error: 'Unable to save debit.' });
      res.json({ message: 'Debit saved successfully.' });
    });
  });
});

module.exports = router;

const express = require('express');
const db = require('../db');
const { authMiddleware } = require('./auth');

const router = express.Router();
router.use(authMiddleware);

const formatISODate = (dateString) => {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
};

router.get('/', (req, res) => {
  db.all(
    'SELECT id, amount, tenure_months, interest_rate, start_date, maturity_date, status, created_at FROM deposits WHERE user_id = ? ORDER BY created_at DESC',
    [req.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Unable to load deposits.' });
      res.json({ deposits: rows });
    }
  );
});

router.post('/', (req, res) => {
  const { amount, tenureMonths, interestRate, startDate, description, category } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Deposit amount must be greater than zero.' });
  if (!tenureMonths || tenureMonths <= 0) return res.status(400).json({ error: 'Tenure must be a positive number.' });
  if (amount <= 0) return res.status(400).json({ error: 'Deposit amount must be greater than zero.' });

  db.get('SELECT current_balance FROM users WHERE id = ?', [req.userId], (err, user) => {
    if (err || !user) return res.status(500).json({ error: 'Unable to read balance.' });
    if (amount > user.current_balance) {
      return res.status(400).json({ error: 'Deposit amount cannot exceed current balance.' });
    }

    const debitDate = formatISODate(startDate || new Date().toISOString());
    const startIso = debitDate;
    const maturity = new Date(startIso);
    maturity.setMonth(maturity.getMonth() + Number(tenureMonths));
    const maturityIso = maturity.toISOString().split('T')[0];
    const timestamp = Date.now();

    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      db.run(
        'INSERT INTO deposits (user_id, amount, tenure_months, interest_rate, start_date, maturity_date, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [req.userId, amount, tenureMonths, interestRate, startIso, maturityIso, 'active', timestamp],
        function (depositErr) {
          if (depositErr) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Unable to create deposit.' });
          }

          db.run(
            'INSERT INTO transactions (user_id, type, amount, description, category, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.userId, 'debit', amount, description || 'Deposit creation', category || 'Deposit', debitDate, timestamp],
            (txErr) => {
              if (txErr) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: 'Unable to debit balance for deposit.' });
              }

              db.run('COMMIT', (commitErr) => {
                if (commitErr) {
                  db.run('ROLLBACK');
                  return res.status(500).json({ error: 'Unable to finalize deposit.' });
                }

                res.json({ message: 'Deposit created and main balance debited successfully.' });
              });
            }
          );
        }
      );
    });
  });
});

module.exports = router;

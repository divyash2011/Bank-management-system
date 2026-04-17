const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'goodbank-secret-2026';
const LOCK_DURATION_MS = 10 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 3;

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) return res.status(500).json({ error: 'Authentication failed.' });
    if (!user) return res.status(400).json({ error: 'Invalid credentials.' });

    const now = Date.now();
    if (user.locked_until && now < user.locked_until) {
      return res.status(423).json({
        error: 'Account locked after multiple failed attempts. Try again later.'
      });
    }

    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) {
      const failedAttempts = (user.failed_attempts || 0) + 1;
      const updates = [failedAttempts, null, user.id];
      let query = 'UPDATE users SET failed_attempts = ?';
      if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
        query += ', locked_until = ?';
        updates[1] = now + LOCK_DURATION_MS;
      }
      query += ' WHERE id = ?';

      db.run(query, updates, () => {
        return res.status(400).json({ error: 'Invalid credentials.' });
      });
      return;
    }

    db.run(
      'UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?',
      [user.id]
    );

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, {
      expiresIn: '4h'
    });

    res.json({
      token,
      user: {
        username: user.username,
        current_balance: user.current_balance
      }
    });
  });
});

router.post('/forgot-password', (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: 'Username is required.' });

  db.get('SELECT id FROM users WHERE username = ?', [username], (err, user) => {
    if (err || !user) return res.status(400).json({ error: 'User not found.' });

    const resetToken = uuidv4();
    const expiry = Date.now() + 60 * 60 * 1000;
    db.run(
      'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
      [resetToken, expiry, user.id],
      (updateErr) => {
        if (updateErr) return res.status(500).json({ error: 'Unable to create reset token.' });
        res.json({ message: 'Reset token generated.', resetToken });
      }
    );
  });
});

router.post('/reset-password', (req, res) => {
  const { username, resetToken, newPassword } = req.body;
  if (!username || !resetToken || !newPassword) {
    return res.status(400).json({ error: 'Username, reset token, and new password are required.' });
  }

  db.get(
    'SELECT id, reset_token_expiry FROM users WHERE username = ? AND reset_token = ?',
    [username, resetToken],
    (err, user) => {
      if (err || !user) return res.status(400).json({ error: 'Invalid token or username.' });
      if (Date.now() > user.reset_token_expiry) {
        return res.status(400).json({ error: 'Reset token expired.' });
      }

      const passwordHash = bcrypt.hashSync(newPassword, 10);
      db.run(
        'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
        [passwordHash, user.id],
        (updateErr) => {
          if (updateErr) return res.status(500).json({ error: 'Unable to reset password.' });
          res.json({ message: 'Password reset successful.' });
        }
      );
    }
  );
});

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization required.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    req.username = payload.username;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

module.exports = router;
module.exports.authMiddleware = authMiddleware;

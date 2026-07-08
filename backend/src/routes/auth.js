const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');

const router = express.Router();

const createToken = (user) => {
  return jwt.sign({ id: user.id, role: user.role, name: user.name, email: user.email }, process.env.JWT_SECRET || 'supersecretkey', {
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  });
};

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, enrollmentId, password, role } = req.body;
    if (!name || !email || !enrollmentId || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const roleValue = role === 'admin' ? 'admin' : 'student';
    const [result] = await pool.query(
      'INSERT INTO users (name, email, enrollment_id, password_hash, role, joined_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [name, email, enrollmentId, hashed, roleValue]
    );

    const user = { id: result.insertId, name, email, role: roleValue };
    const token = createToken(user);
    res.status(201).json({ user, token });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const [rows] = await pool.query('SELECT id, name, email, enrollment_id, password_hash, role FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    const token = createToken(user);
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, enrollmentId: user.enrollment_id }, token });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

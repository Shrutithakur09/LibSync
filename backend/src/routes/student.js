const express = require('express');
const bcrypt = require('bcryptjs');
const { authMiddleware } = require('../middleware/auth');
const pool = require('../db');

const router = express.Router();
router.use(authMiddleware);

router.get('/profile', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, enrollment_id AS enrollmentId, role, status, joined_at AS joinedAt FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Profile not found' });
    res.json({ profile: rows[0] });
  } catch (error) {
    next(error);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const { name, email, enrollmentId } = req.body;
    if (!name || !email || !enrollmentId) {
      return res.status(400).json({ message: 'Name, email and enrollment ID are required' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
    if (existing.length) {
      return res.status(409).json({ message: 'Email is already in use' });
    }

    await pool.query('UPDATE users SET name = ?, email = ?, enrollment_id = ? WHERE id = ?', [name, email, enrollmentId, req.user.id]);
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.put('/profile/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }

    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const user = rows[0];
    if (!user) return res.status(404).json({ message: 'User not found' });

    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Incorrect current password' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashed, req.user.id]);
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.get('/summary', async (req, res, next) => {
  try {
    const [[bookCount]] = await pool.query('SELECT COUNT(*) AS booksIssued FROM book_reservations WHERE user_id = ? AND status = ?', [req.user.id, 'issued']);
    const [[fineTotal]] = await pool.query('SELECT IFNULL(SUM(amount),0) AS pendingFine FROM fines WHERE user_id = ? AND status = ?', [req.user.id, 'unpaid']);
    const [[totalReservations]] = await pool.query(
      'SELECT COUNT(*) AS totalReservations FROM (SELECT id FROM seat_reservations WHERE user_id = ? UNION ALL SELECT id FROM book_reservations WHERE user_id = ?) x',
      [req.user.id, req.user.id]
    );
    const [upcomingSeat] = await pool.query(
      `SELECT s.seat_number AS seatNumber, r.date, r.start_time AS startTime, r.end_time AS endTime
       FROM seat_reservations r
       JOIN seats s ON r.seat_id = s.id
       WHERE r.user_id = ? AND r.status = 'active'
       ORDER BY r.date ASC, r.start_time ASC LIMIT 1`,
      [req.user.id]
    );
    const [nextDueBook] = await pool.query(
      `SELECT b.title AS bookTitle, r.issue_date AS issueDate, r.due_date AS dueDate
       FROM book_reservations r
       JOIN books b ON r.book_id = b.id
       WHERE r.user_id = ? AND r.status = 'issued'
       ORDER BY r.due_date ASC LIMIT 1`,
      [req.user.id]
    );
    res.json({
      summary: {
        booksIssued: bookCount.booksIssued,
        pendingFine: fineTotal.pendingFine,
        totalReservations: totalReservations.totalReservations,
        upcomingSeat: upcomingSeat[0] || null,
        nextDueBook: nextDueBook[0] || null,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/reservations', async (req, res, next) => {
  try {
    const [seatReservations] = await pool.query(
      `SELECT r.id, r.seat_id AS seatId, s.seat_number AS seatNumber, r.date, r.start_time AS startTime, r.end_time AS endTime, r.status
       FROM seat_reservations r
       JOIN seats s ON r.seat_id = s.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    const [bookReservations] = await pool.query(
      `SELECT r.id, r.book_id AS bookId, b.title AS bookTitle, r.issue_date AS issueDate, r.due_date AS dueDate, r.return_date AS returnDate, r.status
       FROM book_reservations r
       JOIN books b ON r.book_id = b.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    res.json({ seatReservations, bookReservations });
  } catch (error) {
    next(error);
  }
});

router.get('/history', async (req, res, next) => {
  try {
    const [seatHistory] = await pool.query(
      `SELECT r.id, s.seat_number AS item, r.date, r.start_time AS startTime, r.end_time AS endTime, r.status
       FROM seat_reservations r
       JOIN seats s ON r.seat_id = s.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    const [bookHistory] = await pool.query(
      `SELECT r.id, b.title AS item, r.issue_date AS date, r.due_date AS dueDate, r.return_date AS returnDate, r.status
       FROM book_reservations r
       JOIN books b ON r.book_id = b.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json({ seatHistory, bookHistory });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

const express = require('express');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const pool = require('../db');

const router = express.Router();
router.use(authMiddleware, adminOnly);

router.get('/', async (req, res, next) => {
  try {
    const [seatReservations] = await pool.query(
      `SELECT r.id, u.name AS user, 'Seat' AS type, s.seat_number AS item, r.date, r.start_time AS start, r.end_time AS end, r.status
       FROM seat_reservations r
       JOIN users u ON r.user_id = u.id
       JOIN seats s ON r.seat_id = s.id
       ORDER BY r.created_at DESC`
    );
    const [bookReservations] = await pool.query(
      `SELECT r.id, u.name AS user, 'Book' AS type, b.title AS item, r.issue_date AS date, r.due_date AS end, r.status
       FROM book_reservations r
       JOIN users u ON r.user_id = u.id
       JOIN books b ON r.book_id = b.id
       ORDER BY r.created_at DESC`
    );
    res.json({ seatReservations, bookReservations });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

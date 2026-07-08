const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const pool = require('../db');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const [seats] = await pool.query('SELECT * FROM seats ORDER BY seat_number');
    res.json({ seats });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/book', async (req, res, next) => {
  try {
    const seatId = Number(req.params.id);
    const { date, startTime, endTime } = req.body;
    if (!date || !startTime || !endTime) {
      return res.status(400).json({ message: 'Booking date and time are required' });
    }

    const [existingSeat] = await pool.query('SELECT * FROM seats WHERE id = ?', [seatId]);
    if (!existingSeat.length) return res.status(404).json({ message: 'Seat not found' });
    const seat = existingSeat[0];
    if (seat.status !== 'available') {
      return res.status(409).json({ message: 'Seat is not available' });
    }

    await pool.query('UPDATE seats SET status = ?, reserved_by = ?, reserved_date = ?, start_time = ?, end_time = ? WHERE id = ?', [
      'reserved', req.user.id, date, startTime, endTime, seatId,
    ]);

    await pool.query('INSERT INTO seat_reservations (seat_id, user_id, date, start_time, end_time, status, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())', [
      seatId, req.user.id, date, startTime, endTime, 'active',
    ]);

    res.json({ message: 'Seat reserved successfully' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/cancel', async (req, res, next) => {
  try {
    const seatId = Number(req.params.id);
    const [seatRows] = await pool.query('SELECT * FROM seats WHERE id = ?', [seatId]);
    const seat = seatRows[0];
    if (!seat) return res.status(404).json({ message: 'Seat not found' });
    if (seat.reserved_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    await pool.query('UPDATE seats SET status = ?, reserved_by = NULL, reserved_date = NULL, start_time = NULL, end_time = NULL WHERE id = ?', ['available', seatId]);
    await pool.query('UPDATE seat_reservations SET status = ? WHERE seat_id = ? AND user_id = ? AND status = ?', ['cancelled', seatId, req.user.id, 'active']);

    res.json({ message: 'Seat reservation cancelled' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/extend', async (req, res, next) => {
  try {
    const seatId = Number(req.params.id);
    const { endTime } = req.body;
    if (!endTime) return res.status(400).json({ message: 'New end time is required' });

    const [seatRows] = await pool.query('SELECT * FROM seats WHERE id = ?', [seatId]);
    const seat = seatRows[0];
    if (!seat) return res.status(404).json({ message: 'Seat not found' });
    if (seat.reserved_by !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    await pool.query('UPDATE seats SET end_time = ? WHERE id = ?', [endTime, seatId]);
    await pool.query('UPDATE seat_reservations SET end_time = ? WHERE seat_id = ? AND user_id = ? AND status = ?', [endTime, seatId, req.user.id, 'active']);

    res.json({ message: 'Seat booking extended' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

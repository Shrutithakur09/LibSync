const express = require('express');
const bcrypt = require('bcryptjs');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const pool = require('../db');

const router = express.Router();
router.use(authMiddleware, adminOnly);
router.get('/profile', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, status, joined_at AS joinedAt FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    res.json({ profile: rows[0] });
  } catch (error) {
    next(error);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email required' });
    }

    await pool.query(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name, email, req.user.id]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.put('/profile/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both passwords required' });
    }

    const [rows] = await pool.query(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    const user = rows[0];
    if (!user) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    const valid = await bcrypt.compare(currentPassword, user.password_hash);

    if (!valid) {
      return res.status(401).json({ message: 'Incorrect current password' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await pool.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [hashed, req.user.id]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
});

router.get('/analytics', async (req, res, next) => {
  try {
    const [[{ total_students }]] = await pool.query("SELECT COUNT(*) AS total_students FROM users WHERE role = 'student'");
    const [[{ total_books }]] = await pool.query('SELECT IFNULL(SUM(total_copies),0) AS total_books FROM books');
    const [[{ active_reservations }]] = await pool.query("SELECT COUNT(*) AS active_reservations FROM (SELECT id FROM seat_reservations WHERE status = 'active' UNION ALL SELECT id FROM book_reservations WHERE status = 'issued') x");
    const [[{ fine_collected }]] = await pool.query("SELECT IFNULL(SUM(amount),0) AS fine_collected FROM fines WHERE status = 'paid'");
    const [popularBooks] = await pool.query('SELECT b.title, COUNT(*) AS reservations FROM book_reservations r JOIN books b ON r.book_id = b.id GROUP BY r.book_id ORDER BY reservations DESC LIMIT 5');
    const [recentActivity] = await pool.query('SELECT u.name AS user, a.action, a.resource, a.created_at AS date, a.status FROM audit_logs a JOIN users u ON a.user_id = u.id ORDER BY a.created_at DESC LIMIT 10');
    const [dailyOccupancy] = await pool.query(
      `SELECT DATE(r.created_at) AS date, COUNT(*) AS seatsBooked
       FROM seat_reservations r
       WHERE r.status = 'active'
       GROUP BY DATE(r.created_at)
       ORDER BY DATE(r.created_at) DESC
       LIMIT 7`
    );
    const [weeklyReservations] = await pool.query(
  `SELECT 
      DAYNAME(r.created_at) AS day,
      COUNT(*) AS reservations,
      FIELD(DAYNAME(r.created_at), 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') AS day_order
   FROM book_reservations r
   WHERE r.status IN ('issued','returned')
   GROUP BY DAYNAME(r.created_at), day_order
   ORDER BY day_order`
);

    res.json({
      summary: { total_students, total_books, active_reservations, fine_collected },
      popularBooks,
      recentActivity,
      dailyOccupancy,
      weeklyReservations,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/users', async (req, res, next) => {
  try {
   const [users] = await pool.query(
  `SELECT u.id, u.name, u.email, u.role, u.status,
    IFNULL((SELECT COUNT(*) FROM seat_reservations
            WHERE user_id = u.id AND status = 'active'),0) +
    IFNULL((SELECT COUNT(*) FROM book_reservations
            WHERE user_id = u.id AND status = 'issued'),0)
    AS active_reservations
   FROM users u
   ORDER BY u.role, u.name`
);
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.post('/users/:id/disable', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    await pool.query('UPDATE users SET status = ? WHERE id = ?', ['disabled', userId]);
    res.json({ message: 'User disabled' });
  } catch (error) {
    next(error);
  }
});

router.post('/users/:id/enable', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    await pool.query('UPDATE users SET status = ? WHERE id = ?', ['active', userId]);
    res.json({ message: 'User enabled' });
  } catch (error) {
    next(error);
  }
});

router.get('/reservations', async (req, res, next) => {
  try {
    const [seatReservations] = await pool.query(
      `SELECT r.id, u.name AS user, 'Seat' AS type, s.seat_number AS item, r.date, r.start_time, r.end_time, r.status
       FROM seat_reservations r
       JOIN users u ON r.user_id = u.id
       JOIN seats s ON r.seat_id = s.id
       ORDER BY r.created_at DESC`
    );

    const [bookReservations] = await pool.query(
      `SELECT r.id, u.name AS user, 'Book' AS type, b.title AS item, r.issue_date AS date, r.due_date AS end_date, r.status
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

router.get('/logs', async (req, res, next) => {
  try {
    const [logs] = await pool.query('SELECT id, user_id, action, resource, status, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 50');
    res.json({ logs });
  } catch (error) {
    next(error);
  }
});

router.post('/seats/:id/disable', async (req, res, next) => {
  try {
    const seatId = Number(req.params.id);
    await pool.query('UPDATE seats SET status = ? WHERE id = ?', ['disabled', seatId]);
    res.json({ message: 'Seat disabled' });
  } catch (error) {
    next(error);
  }
});

router.post('/seats/:id/enable', async (req, res, next) => {
  try {
    const seatId = Number(req.params.id);
    await pool.query('UPDATE seats SET status = ? WHERE id = ?', ['available', seatId]);
    res.json({ message: 'Seat enabled' });
  } catch (error) {
    next(error);
  }
});

router.post('/seats', async (req, res, next) => {
  try {
    const { seatNumber } = req.body;
    if (!seatNumber) return res.status(400).json({ message: 'Seat number is required' });

    const [existing] = await pool.query('SELECT id FROM seats WHERE seat_number = ?', [seatNumber]);
    if (existing.length) return res.status(409).json({ message: 'Seat number already exists' });

    await pool.query('INSERT INTO seats (seat_number, status, updated_at) VALUES (?, ?, NOW())', [seatNumber, 'available']);
    res.status(201).json({ message: 'Seat created successfully' });
  } catch (error) {
    next(error);
  }
});

router.post('/seats/:id/release', async (req, res, next) => {
  try {
    const seatId = Number(req.params.id);
    await pool.query(
      'UPDATE seats SET status = ?, reserved_by = NULL, reserved_date = NULL, start_time = NULL, end_time = NULL, updated_at = NOW() WHERE id = ?',
      ['available', seatId]
    );
    await pool.query('UPDATE seat_reservations SET status = ? WHERE seat_id = ? AND status = ?', ['completed', seatId, 'active']);
    res.json({ message: 'Seat released' });
  } catch (error) {
    next(error);
  }
});
router.get('/fines', async (req, res, next) => {
  try {
    const [fines] = await pool.query(`
      SELECT 
        f.id,
        u.name AS user,
        b.title AS book,
        f.amount,
        f.status,
        f.due_date
      FROM fines f
      JOIN users u ON f.user_id = u.id
      LEFT JOIN book_reservations br ON f.book_reservation_id = br.id
      LEFT JOIN books b ON br.book_id = b.id
      ORDER BY f.created_at DESC
    `);

    res.json({ fines });
  } catch (error) {
    next(error);
  }
});
router.get('/notifications', async (req, res, next) => {
  try {
    const [notifications] = await pool.query(`
      SELECT
        id,
        title,
        message,
        is_read,
        created_at
      FROM notifications
      ORDER BY created_at DESC
    `);

    res.json({ notifications });
  } catch (error) {
    next(error);
  }
});
// Mark all notifications as read
router.put('/notifications/read', async (req, res, next) => {
  try {
    await pool.query(`
      UPDATE notifications
      SET is_read = 1
      WHERE is_read = 0
    `);

    res.json({
      message: 'Notifications marked as read',
    });
  } catch (error) {
    next(error);
  }
});
module.exports = router;

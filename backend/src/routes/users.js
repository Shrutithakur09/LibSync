const express = require('express');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const pool = require('../db');

const router = express.Router();
router.use(authMiddleware, adminOnly);

router.get('/', async (req, res, next) => {
  try {
    const [users] = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.status,
        IFNULL((SELECT COUNT(*) FROM seat_reservations WHERE user_id = u.id AND status = 'active'),0) + IFNULL((SELECT COUNT(*) FROM book_reservations WHERE user_id = u.id AND status = 'issued'),0) AS active_reservations,
        IFNULL((SELECT SUM(amount) FROM fines WHERE user_id = u.id AND status = 'unpaid'),0) AS fine_amount
      FROM users u
      ORDER BY u.role, u.name`
    );
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/disable', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    await pool.query('UPDATE users SET status = ? WHERE id = ?', ['disabled', userId]);
    res.json({ message: 'User disabled' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/enable', async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    await pool.query('UPDATE users SET status = ? WHERE id = ?', ['active', userId]);
    res.json({ message: 'User enabled' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

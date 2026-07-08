const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const pool = require('../db');

const router = express.Router();
router.use(authMiddleware);

router.get('/:userId', async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    if (req.user.id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [fines] = await pool.query(
      `SELECT f.id, f.amount, f.due_date, f.status,
         IFNULL(DATEDIFF(CURDATE(), f.due_date), 0) AS days_late,
         b.title AS book_title
       FROM fines f
       LEFT JOIN book_reservations r ON f.book_reservation_id = r.id
       LEFT JOIN books b ON r.book_id = b.id
       WHERE f.user_id = ?
       ORDER BY f.due_date DESC`,
      [userId]
    );

    res.json({ fines });
  } catch (error) {
    next(error);
  }
});

router.post('/pay', async (req, res, next) => {
  try {
    const { fineId } = req.body;
    if (!fineId) return res.status(400).json({ message: 'Fine ID required' });

    const [rows] = await pool.query('SELECT * FROM fines WHERE id = ?', [fineId]);
    const fine = rows[0];
    if (!fine) return res.status(404).json({ message: 'Fine not found' });
    if (fine.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await pool.query('UPDATE fines SET status = ? WHERE id = ?', ['paid', fineId]);
    res.json({ message: 'Fine payment successful' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

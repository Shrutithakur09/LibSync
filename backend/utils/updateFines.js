const pool = require('../src/db');

const updateOverdueFines = async () => {
  try {
    const [overdueBooks] = await pool.query(`
      SELECT id, user_id, due_date
      FROM book_reservations
      WHERE status = 'issued' AND due_date < CURDATE()
    `);

    for (const book of overdueBooks) {
      const daysLate = Math.max(
        0,
        Math.floor((new Date() - new Date(book.due_date)) / (1000 * 60 * 60 * 24))
      );

      const fineAmount = daysLate * 10; // ₹10 per day

      const [existing] = await pool.query(
        'SELECT id FROM fines WHERE book_reservation_id = ?',
        [book.id]
      );

      if (existing.length > 0) {
        await pool.query(
          'UPDATE fines SET amount = ? WHERE book_reservation_id = ? AND status = "unpaid"',
          [fineAmount, book.id]
        );
      } else {
        await pool.query(
          `INSERT INTO fines 
          (user_id, book_reservation_id, amount, due_date, status, created_at)
          VALUES (?, ?, ?, ?, 'unpaid', NOW())`,
          [book.user_id, book.id, fineAmount, book.due_date]
        );
      }
    }
  } catch (error) {
    console.error('Fine update error:', error);
  }
};

module.exports = updateOverdueFines;
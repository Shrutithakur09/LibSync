const express = require('express');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const pool = require('../db');
const { getIO } = require('../socket');

const router = express.Router();

router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const [books] = await pool.query('SELECT * FROM books ORDER BY title');
    res.json({ books });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM books WHERE id = ?',
      [req.params.id]
    );

    const book = rows[0];

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ book });
  } catch (error) {
    next(error);
  }
});

router.post('/', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      totalCopies,
      publisher,
      publicationYear,
      description,
      coverUrl,
    } = req.body;

    if (!title || !author || !isbn || !category || !totalCopies) {
      return res
        .status(400)
        .json({ message: 'All required fields must be provided' });
    }

    await pool.query(
      `INSERT INTO books
      (title, author, isbn, category, total_copies, available_copies,
      publisher, publication_year, description, cover_url, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        title,
        author,
        isbn,
        category,
        totalCopies,
        totalCopies,
        publisher || '',
        publicationYear || '',
        description || '',
        coverUrl || '',
        'available',
      ]
    );
// Save notification in database
try {
  await pool.query(
    `INSERT INTO notifications (title, message)
     VALUES (?, ?)`,
    [
      '📚 Book Added',
      `New book "${title}" was added to the library.`,
    ]
  );
} catch (err) {
  console.log(err);
}

// Send live notification
const io = getIO();

io.to('admins').emit('notification', {
  title: '📚 Book Added',
  message: `New book "${title}" was added to the library.`,
  time: new Date(),
});
    res.status(201).json({
      message: 'Book added successfully',
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      totalCopies,
      publisher,
      publicationYear,
      description,
      coverUrl,
    } = req.body;

    const [rows] = await pool.query(
      'SELECT * FROM books WHERE id = ?',
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await pool.query(
      `UPDATE books
       SET title = ?, author = ?, isbn = ?, category = ?,
       total_copies = ?, available_copies = ?,
       publisher = ?, publication_year = ?, description = ?, cover_url = ?
       WHERE id = ?`,
      [
        title,
        author,
        isbn,
        category,
        totalCopies,
        totalCopies,
        publisher || '',
        publicationYear || '',
        description || '',
        coverUrl || '',
        req.params.id,
      ]
    );
try {
  await pool.query(
    `INSERT INTO notifications (title, message)
     VALUES (?, ?)`,
    [
      '✏️ Book Updated',
      `Book "${title}" was updated.`,
    ]
  );
} catch (err) {
  console.log(err);
}

const io = getIO();

io.to('admins').emit('notification', {
  title: '✏️ Book Updated',
  message: `Book "${title}" was updated.`,
  time: new Date(),
});
    res.json({
      message: 'Book updated successfully',
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
   const [bookRows] = await pool.query(
  'SELECT title FROM books WHERE id = ?',
  [req.params.id]
);

const bookTitle =
  bookRows.length > 0 ? bookRows[0].title : 'Unknown Book';

await pool.query(
  'DELETE FROM books WHERE id = ?',
  [req.params.id]
);

// Save notification
try {
  await pool.query(
    `INSERT INTO notifications (title, message)
     VALUES (?, ?)`,
    [
  '🗑 Book Deleted',
  `Book "${bookTitle}" was deleted from the library.`,
]
  );
} catch (err) {
  console.log(err);
}

// Live notification
const io = getIO();

io.to('admins').emit('notification', {
  title: '🗑 Book Deleted',
 message: `Book "${bookTitle}" was deleted from the library.`,
  time: new Date(),
});

res.json({
  message: 'Book deleted successfully',
});
  } catch (error) {
    next(error);
  }
});

router.post('/:id/reserve', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM books WHERE id = ?',
      [req.params.id]
    );

    const book = rows[0];

    if (!book) {
      return res.status(404).json({
        message: 'Book not found',
      });
    }

    if (book.available_copies < 1) {
      await pool.query(
        `INSERT INTO book_waitlist
        (book_id, user_id, status, created_at)
        VALUES (?, ?, ?, NOW())`,
        [req.params.id, req.user.id, 'waiting']
      );

      return res.status(200).json({
        message: 'Book currently unavailable. Added to waitlist.',
      });
    }

    await pool.query(
      'UPDATE books SET available_copies = available_copies - 1 WHERE id = ?',
      [req.params.id]
    );
    

    await pool.query(
      `INSERT INTO book_reservations
      (book_id, user_id, issue_date, due_date, status, created_at)
      VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), ?, NOW())`,
      [req.params.id, req.user.id, 'issued']
    );

    // Save notification in database
   try {
  await pool.query(
    `INSERT INTO notifications (title, message)
     VALUES (?, ?)`,
    [
      '📚 Book Reserved',
      `${req.user.name} reserved "${book.title}"`,
    ]
  );

  console.log("✅ Notification saved in database");
} catch (err) {
  console.log("❌ Notification DB Error:");
  console.log(err);
}

    // Send live notification
    const io = getIO();

    io.to('admins').emit('notification', {
      title: '📚 Book Reserved',
      message: `${req.user.name} reserved "${book.title}"`,
      time: new Date(),
    });

    res.json({
      message: 'Book reserved successfully',
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/return', authMiddleware, async (req, res, next) => {
  try {
    const bookId = Number(req.params.id);

    const [rows] = await pool.query(
      `SELECT *
       FROM book_reservations
       WHERE book_id = ?
       AND user_id = ?
       AND status = ?`,
      [bookId, req.user.id, 'issued']
    );

    if (!rows.length) {
      return res.status(404).json({
        message: 'Issued book reservation not found',
      });
    }

    await pool.query(
      'UPDATE book_reservations SET status = ?, return_date = NOW() WHERE id = ?',
      ['returned', rows[0].id]
    );

    await pool.query(
      'UPDATE books SET available_copies = available_copies + 1 WHERE id = ?',
      [bookId]
    );
const [bookRows] = await pool.query(
  'SELECT title FROM books WHERE id = ?',
  [bookId]
);

// Save notification
try {
  await pool.query(
    `INSERT INTO notifications (title, message)
     VALUES (?, ?)`,
    [
      '📚 Book Returned',
      `${req.user.name} returned "${bookRows[0].title}"`,
    ]
  );
} catch (err) {
  console.log(err);
}

// Live notification
const io = getIO();

io.to('admins').emit('notification', {
  title: '📚 Book Returned',
  message: `${req.user.name} returned "${bookRows[0].title}"`,
  time: new Date(),
});
    res.json({
      message: 'Book returned successfully',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
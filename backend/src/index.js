require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');

const { initSocket } = require('./socket');

const authRoutes = require('./routes/auth');
const seatRoutes = require('./routes/seats');
const bookRoutes = require('./routes/books');
const fineRoutes = require('./routes/fines');
const adminRoutes = require('./routes/admin');
const reservationRoutes = require('./routes/reservations');
const userRoutes = require('./routes/users');

const updateOverdueFines = require('../utils/updateFines');

const app = express();

app.use(cors());
app.use(express.json());

// Auto-update overdue fines
app.use(async (req, res, next) => {
  await updateOverdueFines();
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/student', require('./routes/student'));
app.use('/api/users', userRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/fines', fineRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Smart Library API',
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Server error',
  });
});

// Create HTTP Server
const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
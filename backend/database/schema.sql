CREATE DATABASE IF NOT EXISTS smart_library;
USE smart_library;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  enrollment_id VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  joined_at DATETIME NOT NULL,
  status ENUM('active', 'disabled') NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS seats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seat_number VARCHAR(16) NOT NULL UNIQUE,
  status ENUM('available','reserved','occupied','disabled') NOT NULL DEFAULT 'available',
  reserved_by INT NULL,
  reserved_date DATE NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  updated_at DATETIME NULL,
  FOREIGN KEY (reserved_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS seat_reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seat_id INT NOT NULL,
  user_id INT NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status ENUM('active','completed','cancelled') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL,
  FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(240) NOT NULL,
  author VARCHAR(160) NOT NULL,
  isbn VARCHAR(64) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  total_copies INT NOT NULL DEFAULT 0,
  available_copies INT NOT NULL DEFAULT 0,
  publisher VARCHAR(120) DEFAULT '',
  publication_year YEAR NULL,
  description TEXT,
  cover_url VARCHAR(255) DEFAULT '',
  status ENUM('available','reserved','issued') NOT NULL DEFAULT 'available',
  created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS book_reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE NULL,
  status ENUM('issued','returned','waitlisted') NOT NULL DEFAULT 'issued',
  created_at DATETIME NOT NULL,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS book_waitlist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  status ENUM('waiting','notified') NOT NULL DEFAULT 'waiting',
  created_at DATETIME NOT NULL,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_reservation_id INT NULL,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  due_date DATE NOT NULL,
  status ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  created_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_reservation_id) REFERENCES book_reservations(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  action VARCHAR(180) NOT NULL,
  resource VARCHAR(180) NOT NULL,
  status VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT IGNORE INTO seats (seat_number, status, updated_at)
VALUES
('A1','available',NOW()),('A2','available',NOW()),('A3','available',NOW()),('A4','available',NOW()),('A5','available',NOW()),
('B1','available',NOW()),('B2','available',NOW()),('B3','available',NOW()),('B4','available',NOW()),('B5','available',NOW()),
('C1','available',NOW()),('C2','available',NOW()),('C3','available',NOW()),('C4','available',NOW()),('C5','available',NOW()),
('D1','available',NOW()),('D2','available',NOW()),('D3','available',NOW()),('D4','available',NOW()),('D5','available',NOW());
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

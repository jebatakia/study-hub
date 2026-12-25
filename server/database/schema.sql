-- Study Hub MySQL schema (MySQL 8 / MariaDB 10.5+)
CREATE DATABASE IF NOT EXISTS study_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE study_hub;

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS seats;
DROP TABLE IF EXISTS study_spaces;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  user_id     INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(60)  NOT NULL,
  email       VARCHAR(120) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,          -- bcrypt hash
  role        ENUM('student','provider','admin') NOT NULL DEFAULT 'student',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE study_spaces (
  space_id        INT AUTO_INCREMENT PRIMARY KEY,
  owner_id        INT NOT NULL,
  name            VARCHAR(100) NOT NULL,
  location        VARCHAR(200) NOT NULL,
  description     VARCHAR(1000) NULL,
  open_time       TIME NOT NULL,
  close_time      TIME NOT NULL,
  price_per_hour  DECIMAL(8,2) NOT NULL DEFAULT 0,
  facilities      JSON,                        -- ["Wi-Fi","AC","Power"]
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CHECK (open_time < close_time)
) ENGINE=InnoDB;

CREATE TABLE seats (
  seat_id      INT AUTO_INCREMENT PRIMARY KEY,
  space_id     INT NOT NULL,
  seat_number  VARCHAR(20) NOT NULL,
  status       ENUM('available','reserved','occupied','unavailable') NOT NULL DEFAULT 'available',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (space_id) REFERENCES study_spaces(space_id) ON DELETE CASCADE,
  UNIQUE KEY uq_seat (space_id, seat_number)
) ENGINE=InnoDB;

CREATE TABLE bookings (
  booking_id      INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  seat_id         INT NOT NULL,
  booking_date    DATE NOT NULL,
  start_time      TIME NOT NULL,
  end_time        TIME NOT NULL,
  status          ENUM('confirmed','checked_in','completed','cancelled','no_show') NOT NULL DEFAULT 'confirmed',
  checked_in_at   DATETIME NULL,
  checked_out_at  DATETIME NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (seat_id) REFERENCES seats(seat_id) ON DELETE CASCADE,
  INDEX idx_seat_date (seat_id, booking_date),
  INDEX idx_user_date (user_id, booking_date),
  CHECK (start_time < end_time)
) ENGINE=InnoDB;

CREATE TABLE reviews (
  review_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  space_id    INT NOT NULL,
  rating      TINYINT NOT NULL,
  comment     VARCHAR(500),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)  REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (space_id) REFERENCES study_spaces(space_id) ON DELETE CASCADE,
  UNIQUE KEY uq_review (user_id, space_id),
  CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

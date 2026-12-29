
CREATE DATABASE IF NOT EXISTS siakad
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE siakad;


DROP TABLE IF EXISTS kelas;
CREATE TABLE kelas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_kelas VARCHAR(20) NOT NULL
);

INSERT INTO kelas (id, nama_kelas) VALUES
(1, 'X-A'),
(2, 'X-B'),
(3, 'XI-IPA'),
(4, 'XI-IPS'),
(5, 'XII-IPA');


DROP TABLE IF EXISTS siswa;
CREATE TABLE siswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  nis VARCHAR(20) NOT NULL,
  kelas VARCHAR(20) NOT NULL,
  hadir ENUM('H', 'S', 'I', 'A') NOT NULL DEFAULT 'H',
  tugas INT NOT NULL DEFAULT 0,
  uts INT NOT NULL DEFAULT 0,
  uas INT NOT NULL DEFAULT 0
);

INSERT INTO siswa (id, nama, nis, kelas, hadir, tugas, uts, uas) VALUES
(1, 'Ahmad Fauzi', '24101', 'X-A', 'H', 70, 65, 60),
(2, 'Siti Aisyah', '24102', 'X-B', 'H', 77, 76, 73),
(3, 'Budi Santoso', '24103', 'XI-IPA', 'H', 84, 87, 86),
(4, 'Dewi Lestari', '24104', 'XI-IPS', 'S', 91, 68, 64),
(5, 'Rizky Ramadhan', '24105', 'XII-IPA', 'H', 98, 79, 77),
(6, 'Putri Maharani', '24106', 'X-A', 'A', 75, 90, 90),
(7, 'Eko Prasetyo', '24107', 'X-B', 'H', 82, 71, 68),
(8, 'Nadia Safitri', '24108', 'XI-IPA', 'H', 89, 82, 81),
(9, 'Fajar Nugroho', '24109', 'XI-IPS', 'H', 96, 93, 94),
(10, 'Laras Wulandari', '24110', 'XII-IPA', 'H', 73, 74, 72),
(11, 'Dimas Aditya', '24111', 'X-A', 'S', 80, 85, 85),
(12, 'Rina Kusuma', '24112', 'X-B', 'H', 87, 66, 63);


DROP TABLE IF EXISTS guru;
CREATE TABLE guru (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  mapel VARCHAR(80) NOT NULL,
  wali_kelas VARCHAR(20) NOT NULL DEFAULT '-'
);

INSERT INTO guru (id, nama, mapel, wali_kelas) VALUES
(1, 'Drs. Slamet Riyadi', 'Matematika', 'X-A'),
(2, 'Sri Wahyuni, S.Pd', 'Bahasa Indonesia', 'X-B'),
(3, 'Agus Hartono, S.Pd', 'Fisika', 'XI-IPA'),
(4, 'Ratna Dewi, M.Pd', 'Bahasa Inggris', 'XI-IPS'),
(5, 'Hendra Wijaya, S.Si', 'Biologi', 'XII-IPA'),
(6, 'Yuliana, S.Pd', 'Sejarah', '-');


DROP TABLE IF EXISTS mapel;
CREATE TABLE mapel (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(80) NOT NULL,
  guru_index INT NOT NULL,
  jam INT NOT NULL DEFAULT 2
);

INSERT INTO mapel (id, nama, guru_index, jam) VALUES
(1, 'Matematika', 0, 4),
(2, 'Bahasa Indonesia', 1, 4),
(3, 'Fisika', 2, 3),
(4, 'Bahasa Inggris', 3, 3),
(5, 'Biologi', 4, 3),
(6, 'Sejarah', 5, 3);


DROP TABLE IF EXISTS info;
CREATE TABLE info (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(200) NOT NULL,
  tanggal VARCHAR(30) NOT NULL,
  isi TEXT NOT NULL
);

INSERT INTO info (id, judul, tanggal, isi) VALUES
(1, 'Ujian Akhir Semester dimulai 21 Desember', '15 Des 2026', 'Siswa wajib membawa kartu ujian dan hadir 15 menit sebelum bel masuk.'),
(2, 'Libur semester ganjil', '12 Des 2026', 'Libur dimulai 28 Desember dan masuk kembali 11 Januari.');

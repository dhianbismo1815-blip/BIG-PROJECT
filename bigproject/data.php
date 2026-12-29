<?php

include 'koneksi.php';
mysqli_set_charset($koneksi, "utf8mb4");

function jsonOut(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json; charset=utf-8');
    $in = json_decode(file_get_contents('php://input'), true);
    $action = is_array($in) ? ($in['action'] ?? '') : '';

    switch ($action) {
        case 'addSiswa':
            $n = trim((string) ($in['n'] ?? ''));
            $nis = trim((string) ($in['nis'] ?? ''));
            $k = trim((string) ($in['k'] ?? ''));
            if ($n === '' || $nis === '' || $k === '') {
                jsonOut(['ok' => false, 'error' => 'Data siswa belum lengkap'], 400);
            }
            $stmt = mysqli_prepare($koneksi, "INSERT INTO siswa (nama, nis, kelas, hadir, tugas, uts, uas) VALUES (?, ?, ?, 'H', 0, 0, 0)");
            mysqli_stmt_bind_param($stmt, "sss", $n, $nis, $k);
            $ok = mysqli_stmt_execute($stmt);
            $id = (int) mysqli_insert_id($koneksi);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok, 'id' => $id], $ok ? 200 : 500);

        case 'delSiswa':
            $id = (int) ($in['id'] ?? 0);
            $stmt = mysqli_prepare($koneksi, "DELETE FROM siswa WHERE id = ?");
            mysqli_stmt_bind_param($stmt, "i", $id);
            $ok = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok], $ok ? 200 : 500);

        case 'addGuru':
            $n = trim((string) ($in['n'] ?? ''));
            $m = trim((string) ($in['m'] ?? ''));
            if ($n === '' || $m === '') {
                jsonOut(['ok' => false, 'error' => 'Data guru belum lengkap'], 400);
            }
            $stmt = mysqli_prepare($koneksi, "INSERT INTO guru (nama, mapel, wali_kelas) VALUES (?, ?, '-')");
            mysqli_stmt_bind_param($stmt, "ss", $n, $m);
            $ok = mysqli_stmt_execute($stmt);
            $id = (int) mysqli_insert_id($koneksi);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok, 'id' => $id], $ok ? 200 : 500);

        case 'delGuru':
            $id = (int) ($in['id'] ?? 0);
            $idx = -1;
            $pos = 0;
            $res = mysqli_query($koneksi, "SELECT id FROM guru ORDER BY id ASC");
            while ($row = mysqli_fetch_assoc($res)) {
                if ((int) $row['id'] === $id) {
                    $idx = $pos;
                    break;
                }
                $pos++;
            }
            $stmt = mysqli_prepare($koneksi, "DELETE FROM guru WHERE id = ?");
            mysqli_stmt_bind_param($stmt, "i", $id);
            $ok = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            if ($ok && $idx >= 0) {
                $stmtReset = mysqli_prepare($koneksi, "UPDATE mapel SET guru_index = -1 WHERE guru_index = ?");
                mysqli_stmt_bind_param($stmtReset, "i", $idx);
                mysqli_stmt_execute($stmtReset);
                mysqli_stmt_close($stmtReset);

                $stmtShift = mysqli_prepare($koneksi, "UPDATE mapel SET guru_index = guru_index - 1 WHERE guru_index > ?");
                mysqli_stmt_bind_param($stmtShift, "i", $idx);
                mysqli_stmt_execute($stmtShift);
                mysqli_stmt_close($stmtShift);
            }
            jsonOut(['ok' => $ok], $ok ? 200 : 500);

        case 'delKelas':
            $k = trim((string) ($in['k'] ?? ''));
            if ($k === '') {
                jsonOut(['ok' => false, 'error' => 'Nama kelas tidak valid'], 400);
            }
            $stmt = mysqli_prepare($koneksi, "DELETE FROM kelas WHERE nama_kelas = ?");
            mysqli_stmt_bind_param($stmt, "s", $k);
            $ok = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok], $ok ? 200 : 500);

        case 'addMapel':
            $n = trim((string) ($in['n'] ?? ''));
            $g = (int) ($in['g'] ?? 0);
            if ($n === '') {
                jsonOut(['ok' => false, 'error' => 'Nama mapel belum diisi'], 400);
            }
            $stmt = mysqli_prepare($koneksi, "INSERT INTO mapel (nama, guru_index, jam) VALUES (?, ?, 2)");
            mysqli_stmt_bind_param($stmt, "si", $n, $g);
            $ok = mysqli_stmt_execute($stmt);
            $id = (int) mysqli_insert_id($koneksi);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok, 'id' => $id], $ok ? 200 : 500);

        case 'delMapel':
            $id = (int) ($in['id'] ?? 0);
            $stmt = mysqli_prepare($koneksi, "DELETE FROM mapel WHERE id = ?");
            mysqli_stmt_bind_param($stmt, "i", $id);
            $ok = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok], $ok ? 200 : 500);

        case 'addInfo':
            $t = trim((string) ($in['t'] ?? ''));
            $d = trim((string) ($in['d'] ?? ''));
            $b = trim((string) ($in['b'] ?? ''));
            if ($t === '' || $b === '') {
                jsonOut(['ok' => false, 'error' => 'Pengumuman belum lengkap'], 400);
            }
            $stmt = mysqli_prepare($koneksi, "INSERT INTO info (judul, tanggal, isi) VALUES (?, ?, ?)");
            mysqli_stmt_bind_param($stmt, "sss", $t, $d, $b);
            $ok = mysqli_stmt_execute($stmt);
            $id = (int) mysqli_insert_id($koneksi);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok, 'id' => $id], $ok ? 200 : 500);

        case 'delInfo':
            $id = (int) ($in['id'] ?? 0);
            $stmt = mysqli_prepare($koneksi, "DELETE FROM info WHERE id = ?");
            mysqli_stmt_bind_param($stmt, "i", $id);
            $ok = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok], $ok ? 200 : 500);

        case 'abs':
            $id = (int) ($in['id'] ?? 0);
            $v = (string) ($in['v'] ?? 'H');
            if (!in_array($v, ['H', 'S', 'I', 'A'], true)) {
                jsonOut(['ok' => false, 'error' => 'Status absensi tidak valid'], 400);
            }
            $stmt = mysqli_prepare($koneksi, "UPDATE siswa SET hadir = ? WHERE id = ?");
            mysqli_stmt_bind_param($stmt, "si", $v, $id);
            $ok = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok], $ok ? 200 : 500);

        case 'simpanAbsensi':
            $items = is_array($in['items'] ?? null) ? $in['items'] : [];
            $stmt = mysqli_prepare($koneksi, "UPDATE siswa SET hadir = ? WHERE id = ?");
            foreach ($items as $item) {
                $id = (int) ($item['id'] ?? 0);
                $v = (string) ($item['h'] ?? 'H');
                if ($id > 0 && in_array($v, ['H', 'S', 'I', 'A'], true)) {
                    mysqli_stmt_bind_param($stmt, "si", $v, $id);
                    mysqli_stmt_execute($stmt);
                }
            }
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => true]);

        case 'nilai':
            $id = (int) ($in['id'] ?? 0);
            $k = (string) ($in['k'] ?? '');
            $cols = ['t' => 'tugas', 'u' => 'uts', 'a' => 'uas'];
            if (!isset($cols[$k])) {
                jsonOut(['ok' => false, 'error' => 'Kolom nilai tidak valid'], 400);
            }
            $v = max(0, min(100, (int) ($in['v'] ?? 0)));
            $col = $cols[$k];
            $stmt = mysqli_prepare($koneksi, "UPDATE siswa SET {$col} = ? WHERE id = ?");
            mysqli_stmt_bind_param($stmt, "ii", $v, $id);
            $ok = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            jsonOut(['ok' => $ok], $ok ? 200 : 500);

        default:
            jsonOut(['ok' => false, 'error' => 'Aksi tidak dikenal'], 400);
    }
}

header('Content-Type: application/javascript; charset=utf-8');

// 1. Ambil data kelas
$kelas = [];
$qKelas = mysqli_query($koneksi, "SELECT nama_kelas FROM kelas ORDER BY id ASC");
while ($row = mysqli_fetch_assoc($qKelas)) {
    $kelas[] = $row['nama_kelas'];
}

// 2. Ambil data siswa
$siswa = [];
$qSiswa = mysqli_query($koneksi, "SELECT id, nama, nis, kelas, hadir, tugas, uts, uas FROM siswa ORDER BY id ASC");
while ($row = mysqli_fetch_assoc($qSiswa)) {
    $siswa[] = [
        'id'  => (int) $row['id'],
        'n'   => $row['nama'],
        'nis' => $row['nis'],
        'k'   => $row['kelas'],
        'h'   => $row['hadir'],
        't'   => (int) $row['tugas'],
        'u'   => (int) $row['uts'],
        'a'   => (int) $row['uas'],
    ];
}

// 3. Ambil data guru
$guru = [];
$qGuru = mysqli_query($koneksi, "SELECT id, nama, mapel, wali_kelas FROM guru ORDER BY id ASC");
while ($row = mysqli_fetch_assoc($qGuru)) {
    $guru[] = [
        'id'   => (int) $row['id'],
        'n'    => $row['nama'],
        'm'    => $row['mapel'],
        'wali' => $row['wali_kelas'],
    ];
}

// 4. Ambil data mata pelajaran
$mapel = [];
$qMapel = mysqli_query($koneksi, "SELECT id, nama, guru_index, jam FROM mapel ORDER BY id ASC");
while ($row = mysqli_fetch_assoc($qMapel)) {
    $mapel[] = [
        'id'  => (int) $row['id'],
        'n'   => $row['nama'],
        'g'   => (int) $row['guru_index'],
        'jam' => (int) $row['jam'],
    ];
}

// 5. Ambil data pengumuman
$info = [];
$qInfo = mysqli_query($koneksi, "SELECT id, judul, tanggal, isi FROM info ORDER BY id ASC");
while ($row = mysqli_fetch_assoc($qInfo)) {
    $info[] = [
        'id' => (int) $row['id'],
        't'  => $row['judul'],
        'd'  => $row['tanggal'],
        'b'  => $row['isi'],
    ];
}

mysqli_close($koneksi);

$data = [
    'siswa'  => $siswa,
    'guru'   => $guru,
    'mapel'  => $mapel,
    'info'   => $info,
    'nextId' => 100,
];

echo 'window.DATA = ' . json_encode(['kelas' => $kelas, 'data' => $data], JSON_UNESCAPED_UNICODE) . ';';

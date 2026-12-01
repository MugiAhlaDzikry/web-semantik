<?php
// Inisialisasi data mahasiswa awal
session_start();
if (!isset($_SESSION['mahasiswa'])) {
    $_SESSION['mahasiswa'] = [
        [
            'nim' => '2026001',
            'nama' => 'Budi Santoso',
            'alamat' => 'Kota Serang, Banten',
            'hp' => '081234567890'
        ]
    ];
}

$pesan_sukses = "";
$url_wa_redirect = "";

// Helper untuk format nomor WA Indonesia (08xx -> 628xx)
function formatWA($hp) {
    $clean = preg_replace('/[^0-9]/', '', $hp);
    if (strpos($clean, '0') === 0) {
        $clean = '62' . substr($clean, 1);
    } elseif (strpos($clean, '62') !== 0) {
        $clean = '62' . $clean;
    }
    return $clean;
}

// Proses jika tombol Simpan ditekan
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['simpan'])) {
    $nim = htmlspecialchars(trim($_POST['nim']));
    $nama = htmlspecialchars(trim($_POST['nama']));
    $alamat = htmlspecialchars(trim($_POST['alamat']));
    $hp = htmlspecialchars(trim($_POST['hp']));

    $data_baru = [
        'nim' => $nim,
        'nama' => $nama,
        'alamat' => $alamat,
        'hp' => $hp
    ];

    // Simpan data
    array_unshift($_SESSION['mahasiswa'], $data_baru);

    // Format Pesan Notifikasi WA
    $waktu = date('d-m-Y H:i:s');
    $pesan_wa = "🎓 *NOTIFIKASI DATA MAHASISWA BARU* 🎓\n"
              . "_Universitas Bina Bangsa - Web Semantik_\n"
              . "------------------------------------\n"
              . "📌 *NIM*    : {$nim}\n"
              . "👤 *Nama*   : {$nama}\n"
              . "🏠 *Alamat* : {$alamat}\n"
              . "📱 *No. HP* : {$hp}\n"
              . "⏰ *Waktu*  : {$waktu}\n"
              . "------------------------------------\n"
              . "🌐 Format Semantik: Schema.org/Person (JSON-LD)\n"
              . "_Pesan notifikasi otomatis aplikasi kampus._";

    $wa_target = formatWA($hp);
    $url_wa_redirect = "https://api.whatsapp.com/send?phone=" . $wa_target . "&text=" . urlencode($pesan_wa);
    $pesan_sukses = "Data berhasil disimpan! Mengalihkan ke WhatsApp...";
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Aplikasi Kampus Web Semantik & Notifikasi WA (PHP)</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #f1f5f9; padding: 20px; }
        .container { max-width: 800px; margin: auto; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        h1 { color: #1e40af; font-size: 1.5rem; text-align: center; }
        .form-group { margin-bottom: 14px; }
        label { display: block; font-weight: 600; margin-bottom: 5px; }
        input[type="text"], input[type="tel"] { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
        .btn-simpan { background: #25D366; color: white; border: none; padding: 12px 20px; font-weight: bold; border-radius: 6px; cursor: pointer; width: 100%; font-size: 1rem; }
        .btn-simpan:hover { background: #1eb956; }
        .alert { background: #dcfce7; color: #166534; padding: 12px; border-radius: 6px; margin-bottom: 15px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; }
        th { background: #f8fafc; }
        pre { background: #0f172a; color: #f8fafc; padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 0.85rem; }
    </style>
</head>
<body>

<div class="container" itemscope itemtype="https://schema.org/EducationalOrganization">
    <h1>Form Data Mahasiswa - Web Semantik & Notifikasi WA</h1>
    <p style="text-align: center; color: #64748b; font-size: 0.9rem;">Sesuai Soal Ujian Tengah Semester Web Semantik</p>
    <hr style="margin: 15px 0; border: none; border-top: 1px solid #e2e8f0;">

    <?php if ($pesan_sukses): ?>
        <div class="alert">
            <?= $pesan_sukses ?>
            <script>
                // Otomatis buka WhatsApp setelah simpan
                window.open("<?= $url_wa_redirect ?>", "_blank");
            </script>
        </div>
    <?php endif; ?>

    <!-- Form Input Sesuai Papan Tulis (NIM, Nama, Alamat, HP, Simpan) -->
    <form method="POST" action="">
        <div class="form-group">
            <label for="nim">NIM : <small style="color: #0284c7;">(schema:identifier)</small></label>
            <input type="text" id="nim" name="nim" placeholder="Masukkan NIM" required>
        </div>

        <div class="form-group">
            <label for="nama">Nama : <small style="color: #0284c7;">(schema:name)</small></label>
            <input type="text" id="nama" name="nama" placeholder="Masukkan Nama Mahasiswa" required>
        </div>

        <div class="form-group">
            <label for="alamat">Alamat : <small style="color: #0284c7;">(schema:address)</small></label>
            <input type="text" id="alamat" name="alamat" placeholder="Masukkan Alamat" required>
        </div>

        <div class="form-group">
            <label for="hp">HP : <small style="color: #0284c7;">(schema:telephone)</small></label>
            <input type="tel" id="hp" name="hp" placeholder="Contoh: 081234567890" required>
        </div>

        <button type="submit" name="simpan" class="btn-simpan">Simpan -> Notifikasi ke WA</button>
    </form>

    <!-- Representasi Web Semantik JSON-LD -->
    <h3 style="margin-top: 25px; color: #1e293b;">Representasi Web Semantik (JSON-LD Schema.org)</h3>
    <?php
    $mhs_terbaru = $_SESSION['mahasiswa'][0];
    $jsonld = [
        "@context" => "https://schema.org",
        "@type" => "Person",
        "identifier" => $mhs_terbaru['nim'],
        "name" => $mhs_terbaru['nama'],
        "address" => [
            "@type" => "PostalAddress",
            "streetAddress" => $mhs_terbaru['alamat']
        ],
        "telephone" => $mhs_terbaru['hp'],
        "memberOf" => [
            "@type" => "CollegeOrUniversity",
            "name" => "Universitas Bina Bangsa"
        ]
    ];
    ?>
    <pre><?= json_encode($jsonld, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) ?></pre>

    <!-- Inject ke Head dokumen via JSON-LD -->
    <script type="application/ld+json">
        <?= json_encode($jsonld, JSON_UNESCAPED_SLASHES) ?>
    </script>

    <!-- Tabel Data Mahasiswa -->
    <h3 style="margin-top: 25px; color: #1e293b;">Daftar Mahasiswa Terdaftar</h3>
    <table>
        <thead>
            <tr>
                <th>NIM</th>
                <th>Nama</th>
                <th>Alamat</th>
                <th>HP</th>
                <th>Aksi</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($_SESSION['mahasiswa'] as $m): ?>
            <tr itemscope itemtype="https://schema.org/Person">
                <td itemprop="identifier"><?= $m['nim'] ?></td>
                <td itemprop="name"><?= $m['nama'] ?></td>
                <td itemprop="address"><?= $m['alamat'] ?></td>
                <td itemprop="telephone"><?= $m['hp'] ?></td>
                <td>
                    <a href="https://api.whatsapp.com/send?phone=<?= formatWA($m['hp']) ?>&text=<?= urlencode("Halo {$m['nama']}, data Anda (NIM: {$m['nim']}) telah tercatat di sistem kampus.") ?>" target="_blank" style="color: #25D366; font-weight: bold; text-decoration: none;">
                        Chat WA
                    </a>
                </td>
            </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
</div>

</body>
</html>

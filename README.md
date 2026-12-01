# Aplikasi Kampus Web Semantik & Notifikasi WhatsApp (Next.js)

Aplikasi Web modern berbasis **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS** untuk pendataan mahasiswa kampus dengan konsep **Web Semantik** dan integrasi **Notifikasi WhatsApp otomatis**, sesuai dengan soal Ujian Tengah Semester (UTS) mata kuliah **Web Semantik** Fakultas Ilmu Komputer, Universitas Bina Bangsa.

---

## 🚀 Fitur Utama

1. **Form Pendataan Mahasiswa (Sesuai Sketsa Soal)**
   - **NIM** $\rightarrow$ Direpresentasikan sebagai `schema:identifier`
   - **Nama** $\rightarrow$ Direpresentasikan sebagai `schema:name`
   - **Alamat** $\rightarrow$ Direpresentasikan sebagai `schema:address`
   - **HP** $\rightarrow$ Direpresentasikan sebagai `schema:telephone`

2. **Konsep Web Semantik (Machine-Readable Data)**
   - **JSON-LD (Schema.org/Person):** Format semantik berbasis JavaScript Object Notation for Linked Data yang disisipkan ke dalam dokumen web.
   - **RDF N-Triples:** Format graf pengetahuan standar W3C dalam bentuk triplet:
     `Subject (<URI>)` $\rightarrow$ `Predicate (<schema:...>)` $\rightarrow$ `Object ("Literal" / <URI>)`.
   - **Interoperabilitas Tinggi:** Data siap diakses oleh mesin pencari cerdas (Semantic Search), mesin inferensi (*Reasoner*), dan basis data graf (*Triplestore*).

3. **Notifikasi WhatsApp Otomatis (Tombol [Simpan])**
   - Saat tombol **Simpan** diklik, sistem otomatis menyimpan data ke daftar mahasiswa.
   - Mengonversi format nomor HP ke format internasional WhatsApp (`62xxx`).
   - Menyusun pesan berformat rapi dengan rincian data mahasiswa dan status validasi semantik.
   - Membuka WhatsApp secara otomatis melalui URL API resmi WhatsApp (`api.whatsapp.com/send`).
   - Opsi pengiriman fleksibel: dapat ditujukan langsung ke WhatsApp mahasiswa atau ke WhatsApp admin/dosen.

---

## 🛠️ Cara Menjalankan Aplikasi

Pastikan Node.js telah terpasang di komputer Anda.

### 1. Jalankan Server Development:
```bash
npm run dev
```

### 2. Buka di Browser:
Akses alamat berikut di Google Chrome, Mozilla Firefox, atau browser pilihan Anda:
```
http://localhost:3000
```

### 3. Build untuk Produksi:
```bash
npm run build
npm run start
```

---

## 📁 Struktur Proyek
```
UTS/
├── backup_standalone/     # File backup versi HTML statis & PHP sebelumnya
│   ├── index.html
│   ├── index.php
│   └── server.js
├── src/
│   ├── app/
│   │   ├── globals.css    # Styling Tailwind CSS
│   │   ├── layout.tsx     # Root layout dengan Schema.org CollegeOrUniversity
│   │   └── page.tsx       # Halaman utama (Form, Inspector Semantik, Tabel)
│   ├── lib/
│   │   └── semantic.ts    # Generator JSON-LD, RDF Triples, dan URL WhatsApp
│   └── types/
│       └── mahasiswa.ts   # Definisi tipe TypeScript data mahasiswa
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
└── next.config.mjs
```

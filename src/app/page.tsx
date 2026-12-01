"use client";

import React, { useState, useEffect } from "react";
import { Mahasiswa } from "@/types/mahasiswa";
import {
  generateJSONLD,
  generateRDFTriples,
  generateWhatsAppURL,
  formatNomorWA,
  buildPesanWA,
} from "@/lib/semantic";
import {
  Send,
  Database,
  Code2,
  FileCheck2,
  GraduationCap,
  Sparkles,
  Phone,
  User,
  MapPin,
  Hash,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Info,
  Trash2,
  Share2,
  Loader2,
  Radio,
} from "lucide-react";

const DEFAULT_ADMIN_PHONE = "085693396930";

const INITIAL_DATA: Mahasiswa[] = [
  {
    id: "1",
    nim: "112133",
    nama: "Roni",
    alamat: "Jalan lanud gorda desa binuang",
    hp: "085693396930",
    createdAt: new Date().toISOString(),
  },
];

export default function HomePage() {
  const [mahasiswaList, setMahasiswaList] = useState<Mahasiswa[]>(INITIAL_DATA);
  const [form, setForm] = useState({
    nim: "112133",
    nama: "Roni",
    alamat: "Jalan lanud gorda desa binuang",
    hp: "085693396930",
  });
  const [selectedTarget, setSelectedTarget] = useState<"student" | "admin" | "both">("both");
  const [adminPhone, setAdminPhone] = useState(DEFAULT_ADMIN_PHONE);
  const [activeTab, setActiveTab] = useState<"jsonld" | "rdf" | "info">("jsonld");
  const [activeMahasiswa, setActiveMahasiswa] = useState<Mahasiswa>(INITIAL_DATA[0]);
  const [isSending, setIsSending] = useState(false);

  const [notificationStatus, setNotificationStatus] = useState<{
    show: boolean;
    success: boolean;
    title: string;
    message: string;
    target: string;
    waUrlFallback?: string;
  } | null>(null);

  // Load dari LocalStorage jika ada
  useEffect(() => {
    const saved = localStorage.getItem("kampus_mahasiswa_semantik");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMahasiswaList(parsed);
          setActiveMahasiswa(parsed[0]);
        }
      } catch (e) {
        console.error("Gagal load data local storage", e);
      }
    }
  }, []);

  const saveToStorage = (list: Mahasiswa[]) => {
    localStorage.setItem("kampus_mahasiswa_semantik", JSON.stringify(list));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.nim || !form.nama || !form.alamat || !form.hp) {
      alert("Harap lengkapi semua kolom: NIM, Nama, Alamat, dan No. HP!");
      return;
    }

    setIsSending(true);
    setNotificationStatus(null);

    const newMahasiswa: Mahasiswa = {
      id: Date.now().toString(),
      nim: form.nim.trim(),
      nama: form.nama.trim(),
      alamat: form.alamat.trim(),
      hp: form.hp.trim(),
      createdAt: new Date().toISOString(),
    };

    // 1. Simpan ke State & Local Storage
    const updatedList = [newMahasiswa, ...mahasiswaList];
    setMahasiswaList(updatedList);
    setActiveMahasiswa(newMahasiswa);
    saveToStorage(updatedList);

    // 2. Tentukan target pengiriman Fonnte
    let targetNomor = newMahasiswa.hp;
    if (selectedTarget === "admin") {
      targetNomor = adminPhone.trim() || DEFAULT_ADMIN_PHONE;
    } else if (selectedTarget === "both") {
      const cleanAdmin = adminPhone.trim() || DEFAULT_ADMIN_PHONE;
      targetNomor = `${newMahasiswa.hp},${cleanAdmin}`;
    }

    const pesan = buildPesanWA(newMahasiswa);
    const waUrlFallback = generateWhatsAppURL(newMahasiswa.hp, newMahasiswa);

    // 3. Kirim Otomatis di Latar Belakang ke Fonnte Gateway API
    try {
      const res = await fetch("/api/send-wa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target: targetNomor,
          nim: newMahasiswa.nim,
          nama: newMahasiswa.nama,
          alamat: newMahasiswa.alamat,
          hp: newMahasiswa.hp,
          message: pesan,
        }),
      });

      const resData = await res.json();

      if (resData.success) {
        setNotificationStatus({
          show: true,
          success: true,
          title: "Notifikasi WhatsApp Berhasil Terkirim Otomatis!",
          message: `Pesan rincian data mahasiswa (${newMahasiswa.nama} - ${newMahasiswa.nim}) telah dikirim langsung di latar belakang ke nomor [${targetNomor}] via Fonnte Gateway.`,
          target: targetNomor,
          waUrlFallback: waUrlFallback,
        });
      } else {
        const alasan = resData.fonnteResponse?.reason || resData.error || "Gagal mengirim ke Fonnte";
        setNotificationStatus({
          show: true,
          success: false,
          title: "Peringatan Gateway Fonnte",
          message: `Fonnte mengembalikan respon: "${alasan}". Pastikan perangkat WA Anda di dashboard Fonnte dalam status 'Connect'. Anda juga dapat membuka chat secara manual di bawah.`,
          target: targetNomor,
          waUrlFallback: waUrlFallback,
        });
      }
    } catch (err: any) {
      console.error("Gagal request send-wa:", err);
      setNotificationStatus({
        show: true,
        success: false,
        title: "Koneksi Gateway Gagal",
        message: "Tidak dapat terhubung ke endpoint pengiriman. Silakan periksa jaringan Anda atau gunakan tautan manual.",
        target: targetNomor,
        waUrlFallback: waUrlFallback,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Hapus data mahasiswa ini?")) {
      const updated = mahasiswaList.filter((m) => m.id !== id);
      setMahasiswaList(updated);
      saveToStorage(updated);
      if (activeMahasiswa?.id === id && updated.length > 0) {
        setActiveMahasiswa(updated[0]);
      }
    }
  };

  const jsonLdData = activeMahasiswa ? generateJSONLD(activeMahasiswa) : null;
  const rdfTriplesData = activeMahasiswa ? generateRDFTriples(activeMahasiswa) : "";

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Institusi & Matakuliah */}
      <header className="bg-white rounded-2xl p-6 mb-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <GraduationCap className="w-3.5 h-3.5" />
              Web Semantik - Next.js App
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              Fonnte Gateway Auto-Send
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Sistem Informasi Kampus Berbasis Web Semantik
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Fakultas Ilmu Komputer &bull; Universitas Bina Bangsa &bull; Implementasi Standar W3C & Schema.org
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="p-2 bg-emerald-100 rounded-lg text-emerald-800">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">Fonnte WA Gateway:</p>
            <p className="text-emerald-700 font-mono font-medium">085693396930 (Connected)</p>
          </div>
        </div>
      </header>

      {/* Alert Status Notifikasi Otomatis (Fonnte) */}
      {notificationStatus?.show && (
        <div
          className={`mb-6 p-4 rounded-xl border flex items-start justify-between gap-3 shadow-sm transition ${
            notificationStatus.success
              ? "bg-emerald-50 border-emerald-200 text-emerald-950"
              : "bg-amber-50 border-amber-200 text-amber-950"
          }`}
        >
          <div className="flex items-start gap-3">
            {notificationStatus.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            )}
            <div>
              <p className="font-bold text-sm">{notificationStatus.title}</p>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {notificationStatus.message}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {notificationStatus.waUrlFallback && (
              <a
                href={notificationStatus.waUrlFallback}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Buka Chat WA
              </a>
            )}
            <button
              onClick={() => setNotificationStatus(null)}
              className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Grid: Form Input (Sesuai Papan Tulis) & Semantic Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        {/* Kolom Kiri: Form Input Sesuai Papan Tulis */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Form Input Mahasiswa
              </h2>
              <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded">
                Soal No. 4 & 5
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Field NIM */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    NIM:
                  </span>
                  <span className="text-[11px] font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    schema:identifier
                  </span>
                </label>
                <input
                  type="text"
                  name="nim"
                  value={form.nim}
                  onChange={handleInputChange}
                  placeholder="Contoh: 112133"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>

              {/* Field Nama */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    Nama:
                  </span>
                  <span className="text-[11px] font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    schema:name
                  </span>
                </label>
                <input
                  type="text"
                  name="nama"
                  value={form.nama}
                  onChange={handleInputChange}
                  placeholder="Contoh: Roni"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>

              {/* Field Alamat */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    Alamat:
                  </span>
                  <span className="text-[11px] font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    schema:address
                  </span>
                </label>
                <input
                  type="text"
                  name="alamat"
                  value={form.alamat}
                  onChange={handleInputChange}
                  placeholder="Contoh: Jalan lanud gorda desa binuang"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>

              {/* Field HP */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    HP (WhatsApp):
                  </span>
                  <span className="text-[11px] font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    schema:telephone
                  </span>
                </label>
                <input
                  type="tel"
                  name="hp"
                  value={form.hp}
                  onChange={handleInputChange}
                  placeholder="Contoh: 085693396930"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>

              {/* Opsi Pengiriman Notifikasi Otomatis */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">
                    Opsi Target Notifikasi Fonnte:
                  </span>
                  <span className="text-[10px] text-emerald-600 font-mono bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    Auto-Send Background
                  </span>
                </div>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="targetWA"
                      checked={selectedTarget === "both"}
                      onChange={() => setSelectedTarget("both")}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="font-medium text-slate-800">Kirim ke Keduanya</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="targetWA"
                      checked={selectedTarget === "student"}
                      onChange={() => setSelectedTarget("student")}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Ke Mahasiswa</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="targetWA"
                      checked={selectedTarget === "admin"}
                      onChange={() => setSelectedTarget("admin")}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Ke Admin (085693396930)</span>
                  </label>
                </div>
              </div>

              {/* Tombol Simpan -> Notifikasi ke WA Sesuai Papan Tulis */}
              <button
                type="submit"
                disabled={isSending}
                className={`w-full py-3 px-4 rounded-xl font-bold text-white transition flex items-center justify-center gap-2 shadow-sm text-sm ${
                  isSending
                    ? "bg-emerald-400 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99]"
                }`}
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Menyimpan & Mengirim WA via Fonnte...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Simpan &rarr; Notifikasi ke WA
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Kolom Kanan: Semantic Inspector (JSON-LD & RDF N-Triples) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-800">
                  Representasi Web Semantik (Machine-Readable)
                </h2>
              </div>
              <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full font-medium">
                Aktif: {activeMahasiswa ? activeMahasiswa.nama : "Belum Ada"}
              </span>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 mb-4 border-b border-slate-200 pb-2">
              <button
                onClick={() => setActiveTab("jsonld")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === "jsonld"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                JSON-LD (Schema.org)
              </button>
              <button
                onClick={() => setActiveTab("rdf")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === "rdf"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                RDF N-Triples (Graf)
              </button>
              <button
                onClick={() => setActiveTab("info")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === "info"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Penjelasan Logika Soal
              </button>
            </div>

            {/* Tab Contents */}
            {activeTab === "jsonld" && (
              <div className="relative">
                <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-[380px] leading-relaxed shadow-inner">
                  {jsonLdData
                    ? JSON.stringify(jsonLdData, null, 2)
                    : "// Belum ada data mahasiswa"}
                </pre>
                <div className="absolute top-3 right-3 text-[10px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
                  application/ld+json
                </div>
              </div>
            )}

            {activeTab === "rdf" && (
              <div className="relative">
                <pre className="bg-slate-900 text-emerald-400 p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-[380px] leading-relaxed shadow-inner">
                  {rdfTriplesData || "// Belum ada data mahasiswa"}
                </pre>
                <div className="absolute top-3 right-3 text-[10px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
                  text/turtle (Triples)
                </div>
              </div>
            )}

            {activeTab === "info" && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-3 leading-relaxed">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-900">Konsep Nomor 4 (Web Semantik):</strong>
                    <p className="mt-0.5 text-slate-600">
                      Setiap data mahasiswa diberi identitas konseptual menggunakan URI (Uniform Resource Identifier) dan dikaitkan dengan ontologi standar <code>schema:Person</code>. Mesin pencari dan sistem cerdas dapat memahami entitas nama, alamat, telepon, dan nomor induk secara semantik.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-slate-900">Konsep Nomor 5 (Notifikasi Latar Belakang via Fonnte):</strong>
                    <p className="mt-0.5 text-slate-600">
                      Ketika tombol simpan ditekan, endpoint server <code>/api/send-wa</code> secara otomatis mengirimkan payload HTTP POST ke API Fonnte (<code>https://api.fonnte.com/send</code>) menggunakan token otorisasi perangkat WA Anda. Notifikasi langsung masuk ke WhatsApp tujuan secara otomatis di latar belakang tanpa membuka aplikasi WhatsApp di browser.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Standar W3C: RDF, RDFS, OWL, SPARQL Ready</span>
            <span className="font-mono text-emerald-600 font-medium">✓ Valid Schema.org</span>
          </div>
        </div>
      </div>

      {/* Tabel Data Mahasiswa Terdaftar */}
      <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-600" />
              Daftar Mahasiswa Tersimpan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Total {mahasiswaList.length} mahasiswa terdaftar dalam graf pengetahuan kampus
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-semibold">NIM</th>
                <th className="py-3 px-4 font-semibold">Nama Mahasiswa</th>
                <th className="py-3 px-4 font-semibold">Alamat</th>
                <th className="py-3 px-4 font-semibold">No. HP / WA</th>
                <th className="py-3 px-4 font-semibold">Format Semantik</th>
                <th className="py-3 px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mahasiswaList.map((mhs) => {
                const waUrl = generateWhatsAppURL(mhs.hp, mhs);
                const isSelected = activeMahasiswa?.id === mhs.id;

                return (
                  <tr
                    key={mhs.id}
                    onClick={() => setActiveMahasiswa(mhs)}
                    className={`hover:bg-slate-50/80 cursor-pointer transition ${
                      isSelected ? "bg-indigo-50/40" : ""
                    }`}
                  >
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                      {mhs.nim}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {mhs.nama}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {mhs.alamat}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono">
                      {mhs.hp}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                        schema:Person
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white transition font-medium"
                          title="Kirim Pesan WhatsApp"
                        >
                          <Send className="w-3 h-3" />
                          Chat WA
                        </a>
                        <button
                          onClick={() => handleDelete(mhs.id)}
                          className="p-1 rounded text-slate-400 hover:text-red-600 transition"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

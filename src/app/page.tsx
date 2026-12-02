"use client";

import React, { useState, useEffect } from "react";
import { Mahasiswa } from "@/types/mahasiswa";
import {
  generateJSONLD,
  generateRDFTriples,
  generateWhatsAppURL,
  buildPesanWA,
} from "@/lib/semantic";
import {
  Send,
  Code2,
  FileCheck2,
  GraduationCap,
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
  Copy,
  Check,
  Search,
  X,
} from "lucide-react";

const DEFAULT_ADMIN_PHONE = "085693396930";

const INITIAL_DATA: Mahasiswa[] = [];

export default function HomePage() {
  const [mahasiswaList, setMahasiswaList] = useState<Mahasiswa[]>(INITIAL_DATA);
  const [form, setForm] = useState({
    nim: "",
    nama: "",
    alamat: "",
    hp: "",
  });
  const [selectedTarget, setSelectedTarget] = useState<"student" | "admin" | "both">("both");
  const [adminPhone] = useState(DEFAULT_ADMIN_PHONE);
  const [activeTab, setActiveTab] = useState<"jsonld" | "rdf" | "info">("jsonld");
  const [activeMahasiswa, setActiveMahasiswa] = useState<Mahasiswa | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [notificationStatus, setNotificationStatus] = useState<{
    show: boolean;
    success: boolean;
    title: string;
    message: string;
    target: string;
    waUrlFallback?: string;
  } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("kampus_mahasiswa_semantik");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setMahasiswaList(parsed);
          setActiveMahasiswa(parsed.length > 0 ? parsed[0] : null);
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
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.nim.trim() || !form.nama.trim() || !form.alamat.trim() || !form.hp.trim()) {
      setFormError("Semua kolom wajib diisi: NIM, Nama, Alamat, dan No. HP.");
      return;
    }

    setFormError(null);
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

    const updatedList = [newMahasiswa, ...mahasiswaList];
    setMahasiswaList(updatedList);
    setActiveMahasiswa(newMahasiswa);
    saveToStorage(updatedList);

    let targetNomor = newMahasiswa.hp;
    if (selectedTarget === "admin") {
      targetNomor = adminPhone.trim() || DEFAULT_ADMIN_PHONE;
    } else if (selectedTarget === "both") {
      const cleanAdmin = adminPhone.trim() || DEFAULT_ADMIN_PHONE;
      targetNomor = `${newMahasiswa.hp},${cleanAdmin}`;
    }

    const pesan = buildPesanWA(newMahasiswa);
    const waUrlFallback = generateWhatsAppURL(
      selectedTarget === "admin" ? adminPhone : newMahasiswa.hp,
      newMahasiswa
    );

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
          title: "NOTIFIKASI WHATSAPP TERKIRIM OTOMATIS",
          message: `Data mahasiswa (${newMahasiswa.nama} / NIM ${newMahasiswa.nim}) berhasil disimpan dan dikirim ke [${targetNomor}] melalui Fonnte Gateway.`,
          target: targetNomor,
          waUrlFallback,
        });
      } else {
        const alasan =
          resData.fonnteResponse?.reason || resData.error || "Gagal mengirim ke Fonnte";
        setNotificationStatus({
          show: true,
          success: false,
          title: "PERINGATAN GATEWAY FONNTE",
          message: `Respon Fonnte: "${alasan}". Pastikan perangkat WA di dashboard Fonnte berstatus Connect, atau kirim manual via tautan di samping.`,
          target: targetNomor,
          waUrlFallback,
        });
      }
    } catch (err) {
      console.error("Gagal request send-wa:", err);
      setNotificationStatus({
        show: true,
        success: false,
        title: "KONEKSI GATEWAY GAGAL",
        message:
          "Tidak dapat terhubung ke endpoint /api/send-wa. Periksa koneksi jaringan Anda atau gunakan tautan Chat WA manual.",
        target: targetNomor,
        waUrlFallback,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = (id: string) => {
    const updated = mahasiswaList.filter((m) => m.id !== id);
    setMahasiswaList(updated);
    saveToStorage(updated);
    setConfirmDeleteId(null);
    if (activeMahasiswa?.id === id) {
      setActiveMahasiswa(updated.length > 0 ? updated[0] : null);
    }
  };

  const jsonLdData = activeMahasiswa ? generateJSONLD(activeMahasiswa) : null;
  const rdfTriplesData = activeMahasiswa ? generateRDFTriples(activeMahasiswa) : "";

  const handleCopySemantic = async () => {
    const content =
      activeTab === "jsonld"
        ? jsonLdData
          ? JSON.stringify(jsonLdData, null, 2)
          : ""
        : rdfTriplesData;
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      console.error("Gagal menyalin ke clipboard", e);
    }
  };

  const filteredList = mahasiswaList.filter((m) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      m.nim.toLowerCase().includes(q) ||
      m.nama.toLowerCase().includes(q) ||
      m.alamat.toLowerCase().includes(q) ||
      m.hp.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#0A0A0A]">
      {/* Masthead Hitam Kontras Tinggi */}
      <header className="bg-[#0A0A0A] text-white border-b-4 border-[#FAFF00]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FAFF00] text-[#0A0A0A] text-xs font-extrabold uppercase tracking-wider">
                <GraduationCap className="w-4 h-4" />
                Web Semantik
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-white/40 text-white text-xs font-mono uppercase">
                <Radio className="w-3.5 h-3.5 text-[#00E676]" />
                Fonnte Auto-Send
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight uppercase leading-none">
              Sistem Informasi Kampus
            </h1>
            <p className="text-sm text-[#D4D4D4] mt-2 font-mono">
              Fakultas Ilmu Komputer / Universitas Bina Bangsa / Standar W3C &amp; Schema.org
            </p>
          </div>

          <div className="bg-[#141414] border-2 border-[#FAFF00] px-4 py-3 flex items-center gap-3 self-start lg:self-auto">
            <div className="p-2 bg-[#FAFF00] text-[#0A0A0A]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase text-[#D4D4D4]">
                Fonnte WA Gateway
              </p>
              <p className="text-sm font-mono font-bold text-[#FAFF00]">
                {DEFAULT_ADMIN_PHONE} [READY]
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Banner Status Notifikasi */}
        {notificationStatus?.show && (
          <div
            role="status"
            className={`p-5 border-[3px] border-[#0A0A0A] brutal-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              notificationStatus.success
                ? "bg-[#0A0A0A] text-white"
                : "bg-[#C62828] text-white"
            }`}
          >
            <div className="flex items-start gap-3">
              {notificationStatus.success ? (
                <CheckCircle2 className="w-6 h-6 text-[#00E676] flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-6 h-6 text-[#FAFF00] flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-black text-sm uppercase tracking-wide text-[#FAFF00]">
                  {notificationStatus.title}
                </p>
                <p className="text-sm mt-1 leading-relaxed text-white">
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
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FAFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] font-extrabold text-xs uppercase hover:bg-white transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka Chat WA
                </a>
              )}
              <button
                type="button"
                onClick={() => setNotificationStatus(null)}
                className="px-3 py-2.5 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] text-xs font-bold uppercase hover:bg-[#E5E5E5] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FAFF00]"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {/* Workbench Asimetris: Form Input & Semantic Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Kolom Kiri: Form Input Mahasiswa */}
          <section className="lg:col-span-5 bg-white border-[3px] border-[#0A0A0A] brutal-shadow">
            <div className="bg-[#0A0A0A] text-white px-5 py-4 flex items-center justify-between border-b-[3px] border-[#0A0A0A]">
              <h2 className="text-base font-black uppercase tracking-wide flex items-center gap-2">
                <User className="w-4 h-4 text-[#FAFF00]" />
                01 / Input Mahasiswa
              </h2>
              <span className="text-xs font-mono font-bold bg-[#FAFF00] text-[#0A0A0A] px-2 py-0.5">
                SOAL 4 &amp; 5
              </span>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
              {formError && (
                <div
                  role="alert"
                  className="p-3 bg-[#C62828] text-white border-2 border-[#0A0A0A] text-xs font-bold flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Field NIM */}
              <div>
                <label
                  htmlFor="input-nim"
                  className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-[#0A0A0A] mb-1.5"
                >
                  <span className="flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5" />
                    NIM
                  </span>
                  <span className="font-mono text-[11px] bg-[#0A0A0A] text-[#FAFF00] px-1.5 py-0.5">
                    schema:identifier
                  </span>
                </label>
                <input
                  id="input-nim"
                  type="text"
                  name="nim"
                  value={form.nim}
                  onChange={handleInputChange}
                  placeholder="Masukkan NIM"
                  required
                  className="w-full px-3.5 py-3 text-sm font-mono font-semibold bg-[#F4F4F0] text-[#0A0A0A] border-2 border-[#0A0A0A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#FAFF00] transition"
                />
              </div>

              {/* Field Nama */}
              <div>
                <label
                  htmlFor="input-nama"
                  className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-[#0A0A0A] mb-1.5"
                >
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    Nama Lengkap
                  </span>
                  <span className="font-mono text-[11px] bg-[#0A0A0A] text-[#FAFF00] px-1.5 py-0.5">
                    schema:name
                  </span>
                </label>
                <input
                  id="input-nama"
                  type="text"
                  name="nama"
                  value={form.nama}
                  onChange={handleInputChange}
                  placeholder="Masukkan nama lengkap"
                  required
                  className="w-full px-3.5 py-3 text-sm font-semibold bg-[#F4F4F0] text-[#0A0A0A] border-2 border-[#0A0A0A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#FAFF00] transition"
                />
              </div>

              {/* Field Alamat */}
              <div>
                <label
                  htmlFor="input-alamat"
                  className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-[#0A0A0A] mb-1.5"
                >
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Alamat
                  </span>
                  <span className="font-mono text-[11px] bg-[#0A0A0A] text-[#FAFF00] px-1.5 py-0.5">
                    schema:address
                  </span>
                </label>
                <input
                  id="input-alamat"
                  type="text"
                  name="alamat"
                  value={form.alamat}
                  onChange={handleInputChange}
                  placeholder="Masukkan alamat lengkap"
                  required
                  className="w-full px-3.5 py-3 text-sm font-semibold bg-[#F4F4F0] text-[#0A0A0A] border-2 border-[#0A0A0A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#FAFF00] transition"
                />
              </div>

              {/* Field HP */}
              <div>
                <label
                  htmlFor="input-hp"
                  className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-[#0A0A0A] mb-1.5"
                >
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    HP (WhatsApp)
                  </span>
                  <span className="font-mono text-[11px] bg-[#0A0A0A] text-[#FAFF00] px-1.5 py-0.5">
                    schema:telephone
                  </span>
                </label>
                <input
                  id="input-hp"
                  type="tel"
                  name="hp"
                  value={form.hp}
                  onChange={handleInputChange}
                  placeholder="08xxxxxxxxxx"
                  required
                  className="w-full px-3.5 py-3 text-sm font-mono font-semibold bg-[#F4F4F0] text-[#0A0A0A] border-2 border-[#0A0A0A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#FAFF00] transition"
                />
              </div>

              {/* Opsi Target Notifikasi Fonnte */}
              <fieldset className="border-2 border-[#0A0A0A] p-3.5 bg-[#F4F4F0]">
                <legend className="px-2 text-xs font-black uppercase bg-[#0A0A0A] text-white">
                  Target Notifikasi Fonnte
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
                  {[
                    { value: "both" as const, label: "Keduanya" },
                    { value: "student" as const, label: "Mahasiswa" },
                    { value: "admin" as const, label: "Admin" },
                  ].map((opt) => {
                    const isActive = selectedTarget === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center justify-center gap-2 px-3 py-2.5 border-2 border-[#0A0A0A] text-xs font-extrabold uppercase cursor-pointer transition ${
                          isActive
                            ? "bg-[#0A0A0A] text-[#FAFF00]"
                            : "bg-white text-[#0A0A0A] hover:bg-[#FAFF00]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="targetWA"
                          checked={isActive}
                          onChange={() => setSelectedTarget(opt.value)}
                          className="sr-only"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
                <p className="text-[11px] font-mono text-[#0A0A0A] mt-2">
                  Admin default: {adminPhone}
                </p>
              </fieldset>

              {/* Tombol Simpan */}
              <button
                type="submit"
                disabled={isSending}
                className={`w-full py-3.5 px-5 border-[3px] border-[#0A0A0A] font-black uppercase tracking-wide text-sm flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0A0A0A] ${
                  isSending
                    ? "bg-[#E5E5E5] text-[#0A0A0A] cursor-not-allowed"
                    : "bg-[#FAFF00] text-[#0A0A0A] brutal-shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:translate-x-[4px] active:translate-y-[4px]"
                }`}
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Mengirim via Fonnte...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Simpan &amp; Kirim Notifikasi WA
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Kolom Kanan: Semantic Inspector (Hitam Kontras Tinggi) */}
          <section className="lg:col-span-7 bg-[#0A0A0A] text-white border-[3px] border-[#0A0A0A] brutal-shadow-yellow flex flex-col">
            <div className="px-5 py-4 border-b-2 border-white/20 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-black uppercase tracking-wide flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#FAFF00]" />
                02 / Inspektor Web Semantik
              </h2>
              <span className="text-xs font-mono font-bold px-2.5 py-1 bg-[#FAFF00] text-[#0A0A0A]">
                AKTIF: {activeMahasiswa ? activeMahasiswa.nama.toUpperCase() : "BELUM ADA"}
              </span>
            </div>

            {/* Tab Navigation + Copy Button */}
            <div className="px-5 pt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2" role="tablist">
                {[
                  { id: "jsonld" as const, label: "JSON-LD" },
                  { id: "rdf" as const, label: "RDF N-Triples" },
                  { id: "info" as const, label: "Logika Soal" },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide border-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FAFF00] ${
                        active
                          ? "bg-[#FAFF00] text-[#0A0A0A] border-[#FAFF00]"
                          : "bg-[#141414] text-white border-white/30 hover:border-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeTab !== "info" && activeMahasiswa && (
                <button
                  type="button"
                  onClick={handleCopySemantic}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-bold bg-[#141414] text-[#FAFF00] border-2 border-[#FAFF00] hover:bg-[#FAFF00] hover:text-[#0A0A0A] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      TERSALIN
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      SALIN KODE
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Tab Content */}
            <div className="p-5 flex-1">
              {activeTab === "jsonld" && (
                <div className="border-2 border-white/25 bg-[#141414]">
                  <div className="px-4 py-2 border-b border-white/20 flex items-center justify-between text-[11px] font-mono text-[#D4D4D4]">
                    <span>FORMAT: application/ld+json</span>
                    <span className="text-[#FAFF00]">Schema.org/Person</span>
                  </div>
                  <pre className="p-4 text-xs sm:text-sm font-mono text-[#FAFF00] overflow-x-auto max-h-[390px] leading-relaxed">
                    {jsonLdData
                      ? JSON.stringify(jsonLdData, null, 2)
                      : "// Belum ada data mahasiswa aktif. Tambahkan data melalui form di samping."}
                  </pre>
                </div>
              )}

              {activeTab === "rdf" && (
                <div className="border-2 border-white/25 bg-[#141414]">
                  <div className="px-4 py-2 border-b border-white/20 flex items-center justify-between text-[11px] font-mono text-[#D4D4D4]">
                    <span>FORMAT: application/n-triples</span>
                    <span className="text-[#00E676]">Subject / Predicate / Object</span>
                  </div>
                  <pre className="p-4 text-xs sm:text-sm font-mono text-[#00E676] overflow-x-auto max-h-[390px] leading-relaxed">
                    {rdfTriplesData ||
                      "// Belum ada data mahasiswa aktif. Tambahkan data melalui form di samping."}
                  </pre>
                </div>
              )}

              {activeTab === "info" && (
                <div className="space-y-4 text-sm leading-relaxed">
                  <div className="p-4 bg-[#141414] border-2 border-white/30">
                    <div className="flex items-center gap-2 font-black uppercase text-[#FAFF00] mb-1.5">
                      <Info className="w-4 h-4" />
                      Konsep Nomor 4: Web Semantik
                    </div>
                    <p className="text-[#E5E5E5] text-xs sm:text-sm">
                      Setiap data mahasiswa diberi identitas konseptual berupa URI dan dipetakan ke ontologi standar{" "}
                      <code className="bg-[#0A0A0A] text-[#FAFF00] px-1.5 py-0.5 border border-white/20">
                        schema:Person
                      </code>
                      , sehingga mesin pencari dan reasoner memahami entitas NIM, nama, alamat, dan telepon secara terstruktur.
                    </p>
                  </div>

                  <div className="p-4 bg-[#141414] border-2 border-white/30">
                    <div className="flex items-center gap-2 font-black uppercase text-[#00E676] mb-1.5">
                      <Send className="w-4 h-4" />
                      Konsep Nomor 5: Notifikasi WhatsApp Otomatis
                    </div>
                    <p className="text-[#E5E5E5] text-xs sm:text-sm">
                      Saat tombol simpan ditekan, server route{" "}
                      <code className="bg-[#0A0A0A] text-[#00E676] px-1.5 py-0.5 border border-white/20">
                        /api/send-wa
                      </code>{" "}
                      mengirim HTTP POST ke gateway Fonnte secara otomatis di latar belakang, disertai tautan fallback{" "}
                      <code className="bg-[#0A0A0A] text-[#00E676] px-1.5 py-0.5 border border-white/20">
                        api.whatsapp.com/send
                      </code>
                      .
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t-2 border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#D4D4D4]">
              <span>STANDAR W3C: RDF / RDFS / OWL / SPARQL READY</span>
              <span className="text-[#00E676] font-bold">[VALID SCHEMA.ORG]</span>
            </div>
          </section>
        </div>

        {/* Bagian Bawah: Tabel Daftar Mahasiswa Terdaftar */}
        <section className="bg-white border-[3px] border-[#0A0A0A] brutal-shadow">
          <div className="bg-[#0A0A0A] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-black uppercase tracking-wide flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-[#FAFF00]" />
                03 / Daftar Mahasiswa Tersimpan ({mahasiswaList.length})
              </h2>
              <p className="text-xs font-mono text-[#D4D4D4] mt-0.5">
                Klik baris untuk memeriksa representasi JSON-LD dan RDF di inspektor atas.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#0A0A0A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari NIM, nama, alamat..."
                aria-label="Cari mahasiswa"
                className="w-full pl-9 pr-8 py-2 text-xs font-mono font-semibold bg-white text-[#0A0A0A] border-2 border-[#FAFF00] focus:outline-none focus:ring-4 focus:ring-[#FAFF00]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Reset pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#0A0A0A] hover:bg-[#FAFF00] p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {filteredList.length === 0 ? (
            <div className="p-10 text-center space-y-3 bg-white">
              <p className="text-sm font-black uppercase text-[#0A0A0A]">
                {mahasiswaList.length === 0
                  ? "Belum ada data mahasiswa tersimpan."
                  : `Tidak ada data yang cocok dengan "${searchQuery}".`}
              </p>
              <p className="text-xs font-mono text-[#525252]">
                {mahasiswaList.length === 0
                  ? "Isi form Input Mahasiswa di atas lalu tekan Simpan untuk menambahkan entitas baru."
                  : "Ubah kata kunci atau hapus filter pencarian untuk melihat semua data."}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FAFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] text-xs font-extrabold uppercase"
                >
                  Reset Pencarian
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F4F4F0] border-b-[3px] border-[#0A0A0A] text-[#0A0A0A] uppercase font-black">
                    <th className="py-3.5 px-4">NIM</th>
                    <th className="py-3.5 px-4">Nama Mahasiswa</th>
                    <th className="py-3.5 px-4">Alamat</th>
                    <th className="py-3.5 px-4">No. HP / WA</th>
                    <th className="py-3.5 px-4">Ontologi</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#0A0A0A]">
                  {filteredList.map((mhs) => {
                    const waUrl = generateWhatsAppURL(mhs.hp, mhs);
                    const isSelected = activeMahasiswa?.id === mhs.id;
                    const isConfirming = confirmDeleteId === mhs.id;

                    return (
                      <tr
                        key={mhs.id}
                        onClick={() => setActiveMahasiswa(mhs)}
                        className={`cursor-pointer transition ${
                          isSelected
                            ? "bg-[#FAFF00]/35"
                            : "bg-white hover:bg-[#F4F4F0]"
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-[#0A0A0A] whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {isSelected && (
                              <span className="px-1.5 py-0.5 text-[10px] font-black bg-[#0A0A0A] text-[#FAFF00]">
                                AKTIF
                              </span>
                            )}
                            <span>{mhs.nim}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-extrabold text-[#0A0A0A]">
                          {mhs.nama}
                        </td>
                        <td className="py-3.5 px-4 text-[#0A0A0A] max-w-xs truncate">
                          {mhs.alamat}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#0A0A0A] whitespace-nowrap">
                          {mhs.hp}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-block px-2 py-0.5 font-mono font-bold text-[11px] bg-[#0A0A0A] text-white">
                            schema:Person
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div
                            className="inline-flex items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] text-[#FAFF00] border-2 border-[#0A0A0A] font-extrabold uppercase hover:bg-[#FAFF00] hover:text-[#0A0A0A] transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0A0A0A]"
                              title="Kirim Pesan WhatsApp"
                            >
                              <Send className="w-3 h-3" />
                              Chat WA
                            </a>

                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(mhs.id)}
                                  className="px-2.5 py-1.5 bg-[#C62828] text-white border-2 border-[#0A0A0A] font-extrabold uppercase hover:opacity-90"
                                >
                                  Hapus!
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] font-bold uppercase hover:bg-[#F4F4F0]"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(mhs.id)}
                                className="p-2 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] hover:bg-[#C62828] hover:text-white transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0A0A0A]"
                                title="Hapus data mahasiswa"
                                aria-label={`Hapus ${mhs.nama}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

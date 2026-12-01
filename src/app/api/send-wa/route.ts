import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { target, message, nim, nama, alamat, hp } = body;

    const token = process.env.FONNTE_TOKEN || "2CMVo5gj6wP7LwhNv8um";

    if (!target) {
      return NextResponse.json(
        { success: false, error: "Nomor target WhatsApp diperlukan" },
        { status: 400 }
      );
    }

    // Susun pesan jika belum ada
    let finalMessage = message;
    if (!finalMessage) {
      const waktu = new Date().toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      finalMessage = `🎓 *NOTIFIKASI DATA MAHASISWA BARU* 🎓
_Fakultas Ilmu Komputer - Universitas Bina Bangsa_
------------------------------------------------
📌 *NIM*      : ${nim || "-"}
👤 *Nama*     : ${nama || "-"}
🏠 *Alamat*   : ${alamat || "-"}
📱 *No. HP*   : ${hp || target}
⏰ *Waktu*    : ${waktu}
------------------------------------------------
🌐 *Status Web Semantik*:
• Ontology : Schema.org/Person
• Format   : JSON-LD & RDF Triples
• Status   : Tersimpan di Database Kampus
------------------------------------------------
_Notifikasi dikirim otomatis di latar belakang via Fonnte Gateway._`;
    }

    // Kirim request ke Fonnte API menggunakan FormData
    const formData = new FormData();
    formData.append("target", target);
    formData.append("message", finalMessage);
    formData.append("countryCode", "62");

    const fonnteRes = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: token,
      },
      body: formData,
    });

    const resJson = await fonnteRes.json();

    return NextResponse.json({
      success: resJson.status === true || resJson.status === "true",
      fonnteResponse: resJson,
      target: target,
    });
  } catch (error: any) {
    console.error("Error sending WA via Fonnte:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal mengirim notifikasi via Fonnte",
      },
      { status: 500 }
    );
  }
}

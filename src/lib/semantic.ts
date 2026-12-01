import { Mahasiswa, SemanticPersonJSONLD } from "@/types/mahasiswa";

/**
 * Format nomor WhatsApp ke format internasional standar Indonesia (62xxx)
 */
export function formatNomorWA(hp: string): string {
  let clean = hp.replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.substring(1);
  } else if (!clean.startsWith('62')) {
    clean = '62' + clean;
  }
  return clean;
}

/**
 * Generate representasi Web Semantik JSON-LD (Schema.org/Person)
 */
export function generateJSONLD(data: Mahasiswa): SemanticPersonJSONLD {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `https://kampus.ac.id/mahasiswa/${data.nim}`,
    "identifier": data.nim,
    "name": data.nama,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": data.alamat,
    },
    "telephone": data.hp,
    "memberOf": {
      "@type": "CollegeOrUniversity",
      "name": "Universitas Bina Bangsa",
      "department": {
        "@type": "EducationalOrganization",
        "name": "Fakultas Ilmu Komputer",
      },
    },
  };
}

/**
 * Generate representasi RDF N-Triples (Subject - Predicate - Object)
 */
export function generateRDFTriples(data: Mahasiswa): string {
  const uri = `<https://kampus.ac.id/mahasiswa/${data.nim}>`;
  return `${uri} <http://www.w3.org/1999/02/22-rdf-syntax-ns#type> <https://schema.org/Person> .
${uri} <https://schema.org/identifier> "${data.nim}"^^<http://www.w3.org/2001/XMLSchema#string> .
${uri} <https://schema.org/name> "${data.nama}"^^<http://www.w3.org/2001/XMLSchema#string> .
${uri} <https://schema.org/address> "${data.alamat}"^^<http://www.w3.org/2001/XMLSchema#string> .
${uri} <https://schema.org/telephone> "${data.hp}"^^<http://www.w3.org/2001/XMLSchema#string> .
${uri} <https://schema.org/memberOf> <https://kampus.ac.id/universitas/bina-bangsa> .`;
}

/**
 * Buat pesan notifikasi WhatsApp resmi dengan format rapi dan informasi semantik
 */
export function buildPesanWA(data: Mahasiswa): string {
  const waktu = new Date(data.createdAt || Date.now()).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `🎓 *NOTIFIKASI DATA MAHASISWA BARU* 🎓
_Fakultas Ilmu Komputer - Universitas Bina Bangsa_
------------------------------------------------
📌 *NIM*      : ${data.nim}
👤 *Nama*     : ${data.nama}
🏠 *Alamat*   : ${data.alamat}
📱 *No. HP*   : ${data.hp}
⏰ *Waktu*    : ${waktu}
------------------------------------------------
🌐 *Status Web Semantik*:
• Ontology : Schema.org/Person
• Format   : JSON-LD & RDF Triples
• Interop  : Linked Open Data (LOD) Ready
------------------------------------------------
_Data berhasil diverifikasi dan tersimpan dalam sistem kampus._`;
}

/**
 * Generate URL WhatsApp Web / API
 */
export function generateWhatsAppURL(targetPhone: string, data: Mahasiswa): string {
  const waNumber = formatNomorWA(targetPhone);
  const pesan = buildPesanWA(data);
  return `https://api.whatsapp.com/send?phone=${waNumber}&text=${encodeURIComponent(pesan)}`;
}

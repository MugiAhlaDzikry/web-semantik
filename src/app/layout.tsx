import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aplikasi Kampus Web Semantik & Notifikasi WA",
  description: "Aplikasi Pendataan Mahasiswa dengan Konsep Web Semantik (Schema.org / JSON-LD / RDF) dan Notifikasi WhatsApp Otomatis",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const universitySchema = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    "name": "Universitas Bina Bangsa",
    "department": {
      "@type": "EducationalOrganization",
      "name": "Fakultas Ilmu Komputer",
      "course": "Web Semantik"
    }
  };

  return (
    <html lang="id">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(universitySchema) }}
        />
      </head>
      <body className="antialiased min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}

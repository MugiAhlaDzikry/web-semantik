import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-archivo",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Aplikasi Kampus Web Semantik & Notifikasi WA",
  description:
    "Aplikasi Pendataan Mahasiswa dengan Konsep Web Semantik (Schema.org / JSON-LD / RDF) dan Notifikasi WhatsApp Otomatis",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const universitySchema = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: "Universitas Bina Bangsa",
    department: {
      "@type": "EducationalOrganization",
      name: "Fakultas Ilmu Komputer",
      course: "Web Semantik",
    },
  };

  return (
    <html lang="id" className={`${archivo.variable} ${ibmPlexMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(universitySchema) }}
        />
      </head>
      <body className="antialiased min-h-screen bg-[#F4F4F0] text-[#0A0A0A] font-sans selection:bg-[#FAFF00] selection:text-[#0A0A0A]">
        {children}
      </body>
    </html>
  );
}

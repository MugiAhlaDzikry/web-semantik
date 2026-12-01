export interface Mahasiswa {
  id: string;
  nim: string;
  nama: string;
  alamat: string;
  hp: string;
  createdAt: string;
}

export interface SemanticPersonJSONLD {
  "@context": string;
  "@type": string;
  "@id": string;
  identifier: string;
  name: string;
  address: {
    "@type": string;
    streetAddress: string;
  };
  telephone: string;
  memberOf: {
    "@type": string;
    name: string;
    department?: {
      "@type": string;
      name: string;
    };
  };
}

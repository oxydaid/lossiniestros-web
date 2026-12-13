import type { DivisionItem, Member, RankItem, SiteContent } from '../../src/types/content.js';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  theme: {
    dark: '#171614',
    surface: '#211E19',
    surface2: '#29241E',
    accent: '#A96530',
    gold: '#C99A54',
    cream: '#E8DFD0',
    muted: '#92877A',
  },
  brand: {
    shortName: 'LST',
    name: 'LOS SINIESTROS',
    tagline: 'Mexican Cartel',
    logoUrl: '/images/logo-lst.webp',
    navJoinText: 'Join The Family',
  },
  hero: {
    eyebrow: 'Sonora, Mexico — Vice Side',
    titleTop: 'LOS',
    titleAccent: 'SINIESTROS',
    subtitle: 'Power is built through discipline. Loyalty is our foundation. Legacy is our destination.',
    primaryBtnText: 'Discover Us ↗',
    primaryBtnHref: '#identity',
    secondaryBtnText: 'Join The Family',
    bottomMotif: 'Loyalty Above Everything',
    codeLabel: 'LST — 001',
    bgImageUrl:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?q=85&w=2000&auto=format&fit=crop',
    characterImageUrl: '/images/hero.webp',
  },
  identity: {
    eyebrow: '01 / Identity & Culture',
    titleLine1: 'NOT BORN',
    titleLine2: 'TO FOLLOW.',
    titleAccent: 'BORN TO RULE.',
    paragraph1:
      'Los Siniestros bukan sekadar kelompok. Kami adalah warisan dari sindikat elit Sonora, Meksiko, yang dibangun melalui disiplin, kecerdasan, dan loyalitas.',
    paragraph2:
      'Kami percaya bahwa kekuatan sejati tidak perlu dipertontonkan. Pengaruh dibangun secara diam-diam, kepercayaan dijaga dengan konsistensi, dan setiap langkah memiliki tujuan.',
    stats: [
      { label: 'Organization', value: 'LST', accent: true },
      { label: 'Culture', value: 'Mexican Cartel', accent: false },
      { label: 'Origin', value: 'Sonora, MX', accent: false },
      { label: 'Current Base', value: 'Vice Side', accent: true },
    ],
  },
  story: {
    eyebrow: '02 / The Chronicles',
    titlePrefix: 'OUR',
    titleAccent: 'STORY.',
    subtitle: 'Every empire has an origin. Every legacy has a story. This is the story of Los Siniestros.',
    chapter1: {
      number: '01',
      badge: 'The Beginning',
      eyebrow: 'Chapter One',
      titleTop: 'Background',
      titleAccent: '& Origin.',
      paragraphs: [
        'Los Siniestros tidak lahir dari jalanan kemiskinan, melainkan dari sisa-sisa sindikat elit di wilayah pedalaman Sonora, Meksiko.',
        'Dipimpin oleh gabungan figur taktis dan pengusaha bawah tanah, kelompok ini membangun pengaruh melalui perusahaan logistik, investasi properti, serta bisnis impor-ekspor legal.',
        'Bagi Los Siniestros, kekerasan tanpa tujuan adalah kebodohan yang merusak segalanya. Efisiensi, stabilitas, dan diplomasi dingin adalah bagian dari identitas mereka.',
      ],
      imageUrl:
        'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?q=85&w=1200&auto=format&fit=crop',
    },
    chapter2: {
      number: '02',
      badge: 'A New Beginning',
      eyebrow: 'Chapter Two',
      titleTop: 'The Relocation',
      titleAccent: '& Expansion.',
      paragraphs: [
        'Tekanan politik yang meruncing serta perang wilayah antar-faksi di tanah asal memaksa High Command Los Siniestros mengambil langkah taktis: merelokasi pusat operasional dan mengekspansi jaringan ke Vice Side.',
        'Mereka tidak datang sebagai pengungsi tanpa modal. Mereka membawa sisa aset besar, armada taktis, serta modal finansial yang siap diputar.',
        'Sebuah mansion suburban yang terisolasi namun dekat dengan jalur utama dipilih sebagai pusat operasional baru. Di sanalah High Command mengatur arah masa depan organisasi.',
      ],
      imageUrl:
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=85&w=1600&auto=format&fit=crop',
    },
    chapter3: {
      eyebrow: 'Chapter Three',
      titleTop: 'Current',
      titleAccent: 'Objective.',
      paragraphs: [
        'Di Vice Side, Los Siniestros bergerak dengan sangat berhati-hati. Di permukaan, mereka tampil sebagai pengusaha properti dan logistik yang terpandang serta kooperatif.',
        'Namun di balik tembok mansion Vice Side, mereka sedang membangun jaringan Main Supplier berskala besar: merekrut personel lokal yang disiplin, membiayai produksi bahan mentah, serta menjaga stabilitas jaringan bisnis mereka.',
      ],
      quote: '"A new city. A new empire. The same legacy."',
    },
  },
  command: {
    eyebrow: '03 / The Leadership',
    titlePrefix: 'HIGH',
    titleAccent: 'COMMAND.',
    subtitle: 'Four figures. One vision. The leadership responsible for the future of Los Siniestros.',
    viewAllBtnText: 'View All Members →',
    footnote: '* Portrait images can be managed dynamically through the Admin Dashboard.',
  },
  territory: {
    eyebrow: '04 / New Territory',
    titleTop: 'VICE',
    titleAccent: 'SIDE.',
    description: 'From the lands of Sonora to the streets of Vice Side. A new territory awaits. Our legacy continues.',
    badgeText: 'Current Operational Base',
    watermark: 'LST',
    bgImageUrl:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=85&w=1600&auto=format&fit=crop',
    zones: [
      {
        name: 'Suburban Compound',
        tag: 'HQ & Safe House',
        description:
          'Mansion terisolasi di perbukitan pinggiran kota yang menjadi pusat komando High Command serta tempat pertemuan tertutup keluarga.',
      },
      {
        name: 'Sonora Freight Yard',
        tag: 'Logistics Front',
        description:
          'Gudang dan jalur transit ekspor-impor yang menjadi kedok legal pergerakan armada serta distribusi komoditas sindikat.',
      },
      {
        name: 'Southern Harbor Route',
        tag: 'Supply Corridor',
        description:
          'Koridor pelabuhan selatan tempat bongkar muat pasokan strategis dan titik pantau aktivitas rival di Vice Side.',
      },
    ],
  },
  recruitment: {
    eyebrow: '05 / Become One Of Us',
    titleTop: 'EARN YOUR',
    titleAccent: 'PLACE.',
    description:
      'Not everyone belongs here. We seek loyalty, discipline, and individuals who understand the value of brotherhood.',
    ctaText: 'Join Los Siniestros',
    helperText: 'View Requirements & Contact High Command',
  },
  joinModal: {
    eyebrow: 'Recruitment Protocol',
    title: 'EARN YOUR PLACE',
    subtitle: 'Pastikan seluruh persyaratan di bawah ini terpenuhi sebelum menghubungi pihak rekrutmen kami.',
    requirementsTitle: 'Cartel Requirements',
    requirements: [
      'Level 4+',
      'Mau Belajar Bersama',
      'Bisa Mengikuti Arahan Petinggi',
      'Memiliki Solidaritas Tinggi',
      'Mudah Berbaur dengan Orang Lain / Sesama Anggota',
      'Rajin Setoran',
      'Sangat Aktif di Kota / DC / WA',
      'Paham Behaviour Cartel',
      'Paham Rules & BR Vice Side Roleplay',
      'Tidak Baperan IC / OOC',
      'No Mixing',
      'Dilarang Ngartis (Sok Dikenal)',
    ],
    discordLabel: 'Join via Discord',
    discordUrl: 'https://dsc.gg/lossiniestros',
    whatsappLabel: 'Contact via WhatsApp',
    whatsappUrl: 'https://wa.me/6281234567890',
    discordWebhookUrl: '',
  },
  rules: {
    eyebrow: 'Code of Conduct',
    titleTop: 'CARTEL',
    titleAccent: 'RULES.',
    subtitle:
      'Standar perilaku In-Character (IC) dan Out-of-Character (OOC) yang wajib dipahami seluruh anggota maupun calon rekrutan.',
    groups: [
      {
        title: 'In-Character (IC) Protocol',
        tag: 'IC Rules',
        items: [
          'Utamakan diplomasi dingin dan strategi sebelum mengambil tindakan kekerasan terbuka.',
          'Patuhi hierarki komando; setiap operasi berskala besar wajib seizin High Command.',
          'Dilarang membocorkan lokasi markas, jalur logistik, atau identitas petinggi kepada pihak luar.',
          'Jaga etika dan kewibawaan keluarga saat berinteraksi dengan faksi lain maupun warga sipil.',
        ],
      },
      {
        title: 'Out-of-Character (OOC) Discipline',
        tag: 'OOC Rules',
        items: [
          'Patuhi seluruh aturan server Vice Side Roleplay tanpa toleransi terhadap Mixing, Metagaming, atau Powergaming.',
          'Dilarang keras baper IC ke OOC (atau sebaliknya); pisahkan drama karakter dari hubungan komunitas.',
          'Aktif berkomunikasi di Discord/WhatsApp dan beri kabar apabila berhalangan hadir dalam waktu lama.',
          'Saling menghormati sesama anggota, hindari drama internal, dan jaga solidaritas tim.',
        ],
      },
    ],
  },
  footer: {
    copyright: '© 2026 Los Siniestros',
    subtext: 'A GTA Roleplay Organization — Vice Side',
    motto: 'Loyalty Above Everything.',
    discordLabel: 'Official Discord ↗',
    discordUrl: 'https://dsc.gg/lossiniestros',
  },
  seo: {
    siteTitle: 'Los Siniestros — LST | Vice Side',
    metaDescription:
      'Los Siniestros. Mexican Cartel originating from Sonora, Mexico. A new legacy begins in Vice Side Roleplay.',
    keywords: 'Los Siniestros, LST, GTA SAMP Roleplay, Vice Side, Mexican Cartel, Faction Profile',
    canonicalBaseUrl: 'https://lossiniestros.vercel.app',
    ogTitle: 'LOS SINIESTROS — Mexican Cartel | Vice Side',
    ogDescription:
      'Power is built through discipline. Loyalty is our foundation. Legacy is our destination.',
    ogSiteName: 'Los Siniestros',
    ogImageUrl:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?q=80&w=1200&h=630&auto=format&fit=crop',
    twitterCard: 'summary_large_image',
    robotsIndex: true,
  },
};

export const DEFAULT_MEMBERS: Member[] = [
  {
    id: 1,
    ic_name: 'Mateo Mendoza',
    avatar_url:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=85&w=700&auto=format&fit=crop',
    division: 'High Command',
    rank: 'El Patrón',
    bio: `### Supreme Authority\n\n**Mateo Mendoza** adalah arsitek utama di balik relokasi sindikat dari pedalaman Sonora menuju Vice Side.\n\n- Mengendalikan strategi diplomasi tingkat tinggi dan ekspansi bisnis properti.\n- Tidak pernah bertindak gegabah; setiap keputusan dihitung demi stabilitas jangka panjang.\n\n> *"Kekuasaan sejati tidak berteriak. Ia bekerja dalam diam dan memastikan semua pihak tunduk pada aturan."*`,
    is_high_command: true,
    display_order: 1,
    status: 'Active',
  },
  {
    id: 2,
    ic_name: 'Alejandro Vega',
    avatar_url:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=85&w=700&auto=format&fit=crop',
    division: 'Finance & Logistics',
    rank: 'El Contador',
    bio: `### Guardian of the Financial Empire\n\nMengelola arus modal, pencucian aset melalui perusahaan ekspor-impor, serta memastikan logistik Vice Side berjalan tanpa celah.\n\n- Ahli akuntansi bawah tanah dan negosiasi kontrak properti.\n- Memegang kendali penuh atas distribusi kas dan setoran organisasi.`,
    is_high_command: true,
    display_order: 2,
    status: 'Active',
  },
  {
    id: 3,
    ic_name: 'Diego Morales',
    avatar_url:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=85&w=700&auto=format&fit=crop',
    division: 'Tactical Operations',
    rank: 'El Capitán',
    bio: `### Tactical & Field Commander\n\nBertanggung jawab atas disiplin internal, pengamanan mansion, dan pengawalan jalur distribusi utama.\n\n- Memimpin unit taktis saat negosiasi berisiko tinggi.\n- Menegakkan kode etik kartel tanpa kompromi bagi siapa pun yang melanggar.`,
    is_high_command: true,
    display_order: 3,
    status: 'Active',
  },
  {
    id: 4,
    ic_name: 'Rafael Navarro',
    avatar_url:
      'https://images.unsplash.com/photo-1504257432389-52343af06ae3?q=85&w=700&auto=format&fit=crop',
    division: 'Recruitment & Intelligence',
    rank: 'El Reclutador',
    bio: `### Gatekeeper of Los Siniestros\n\nMenyaring kandidat baru di Vice Side, melakukan verifikasi latar belakang, dan memastikan hanya individu loyal yang masuk ke lingkar dalam.\n\n- Mengawasi masa orientasi *Asociado* baru.\n- Mengelola jaringan informasi jalanan dan intelijen kota.`,
    is_high_command: true,
    display_order: 4,
    status: 'Active',
  },
  {
    id: 5,
    ic_name: 'Carlos Ramirez',
    avatar_url:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=85&w=700&auto=format&fit=crop',
    division: 'Tactical Operations',
    rank: 'Sicario',
    bio: `Spesialis pengamanan konvoi logistik di jalur tol selatan Vice Side. Dikenal tenang, minim bicara, dan patuh pada komando **El Capitán**.`,
    is_high_command: false,
    display_order: 5,
    status: 'Active',
  },
  {
    id: 6,
    ic_name: 'Javier Castellanos',
    avatar_url:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=85&w=700&auto=format&fit=crop',
    division: 'Finance & Logistics',
    rank: 'Operador Logístico',
    bio: `Mengatur armada pengiriman dan gudang transit komoditas legal maupun ilegal yang beroperasi di bawah perusahaan samaran *Sonora Freight Co.*`,
    is_high_command: false,
    display_order: 6,
    status: 'Active',
  },
  {
    id: 7,
    ic_name: 'Emilio Herrera',
    avatar_url:
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=85&w=700&auto=format&fit=crop',
    division: 'Security',
    rank: 'Soldado',
    bio: `Penjaga gerbang perimeter mansion suburban dan koordinator patroli malam. Loyal sejak era relokasi awal dari Meksiko.`,
    is_high_command: false,
    display_order: 7,
    status: 'Active',
  },
  {
    id: 8,
    ic_name: 'Lucas Delgado',
    avatar_url:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=85&w=700&auto=format&fit=crop',
    division: 'Recruitment & Intelligence',
    rank: 'Informante',
    bio: `Mengumpulkan informasi pergerakan pasar gelap dan memantau aktivitas faksi rival di distrik pelabuhan Vice Side.`,
    is_high_command: false,
    display_order: 8,
    status: 'Active',
  },
  {
    id: 9,
    ic_name: 'Hector Sandoval',
    avatar_url:
      'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=85&w=700&auto=format&fit=crop',
    division: 'Tactical Operations',
    rank: 'Soldado',
    bio: `Anggota lapangan yang bertugas di sektor distribusi wilayah timur. Aktif dalam operasi pengawalan bahan mentah.`,
    is_high_command: false,
    display_order: 9,
    status: 'Active',
  },
  {
    id: 10,
    ic_name: 'Tomas Ibarra',
    avatar_url:
      'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?q=85&w=700&auto=format&fit=crop',
    division: 'Finance & Logistics',
    rank: 'Asociado',
    bio: `Rekan baru yang tengah menjalani evaluasi di bawah pengawasan divisi logistik. Bertanggung jawab atas pengadaan kendaraan operasional.`,
    is_high_command: false,
    display_order: 10,
    status: 'Active',
  },
];

export const DEFAULT_DIVISIONS: DivisionItem[] = [
  { id: 1, name: 'High Command', description: 'Pimpinan puncak pengambil keputusan strategis organisasi.', display_order: 1 },
  { id: 2, name: 'Finance & Logistics', description: 'Pengelolaan modal, properti, ekspor-impor, dan jalur logistik.', display_order: 2 },
  { id: 3, name: 'Tactical Operations', description: 'Operasi lapangan, konvoi, dan pengawalan komoditas.', display_order: 3 },
  { id: 4, name: 'Recruitment & Intelligence', description: 'Perekrutan anggota baru serta pengumpulan intelijen kota.', display_order: 4 },
  { id: 5, name: 'Security', description: 'Pengamanan perimeter mansion dan ketertiban internal.', display_order: 5 },
];

export const DEFAULT_RANKS: RankItem[] = [
  { id: 1, name: 'El Patrón', hierarchy_level: 1, description: 'Otoritas tertinggi organisasi.' },
  { id: 2, name: 'El Contador', hierarchy_level: 2, description: 'Penjaga imperium finansial dan logistik.' },
  { id: 3, name: 'El Capitán', hierarchy_level: 3, description: 'Komandan taktis lapangan dan disiplin internal.' },
  { id: 4, name: 'El Reclutador', hierarchy_level: 4, description: 'Penjaga gerbang rekrutmen dan intelijen.' },
  { id: 5, name: 'Sicario', hierarchy_level: 5, description: 'Eksekutor taktis dan pengawal operasi berisiko tinggi.' },
  { id: 6, name: 'Operador Logístico', hierarchy_level: 6, description: 'Koordinator armada dan gudang transit.' },
  { id: 7, name: 'Soldado', hierarchy_level: 7, description: 'Personel tempur dan pengamanan wilayah.' },
  { id: 8, name: 'Informante', hierarchy_level: 8, description: 'Pengumpul informasi pasar dan pergerakan rival.' },
  { id: 9, name: 'Asociado', hierarchy_level: 9, description: 'Rekan baru dalam masa orientasi dan evaluasi.' },
];

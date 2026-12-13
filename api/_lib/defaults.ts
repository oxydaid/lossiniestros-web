import type { DivisionItem, Member, RankItem, SiteContent } from '../../src/types/content.js';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  theme: {
    dark: '#141012',
    surface: '#1F181B',
    surface2: '#2B2024',
    accent: '#9D2A2A',
    gold: '#DA4E4E',
    cream: '#F0E6E8',
    muted: '#9A8589',
  },
  brand: {
    shortName: 'NMM',
    name: 'NO MERCY MOB',
    tagline: 'Street Gangster',
    logoUrl: '/images/emblem.webp',
    navJoinText: 'Join The Family',
  },
  hero: {
    eyebrow: 'Las Venturas — Vice Side',
    titleTop: 'NO MERCY',
    titleAccent: 'MOB',
    subtitle: 'Power is built through discipline. Loyalty is our foundation. Legacy is our destination.',
    primaryBtnText: 'Discover Us ↗',
    primaryBtnHref: '#identity',
    secondaryBtnText: 'Join The Family',
    bottomMotif: 'Loyalty Above Everything',
    codeLabel: 'NMM — 001',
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
      'No Mercy Mob bukan sekadar geng jalanan. Kami berdiri di atas disiplin besi, otak yang dingin, dan kesetiaan yang tidak bisa dibeli. Yang lemah akan tersingkir. Yang setia akan naik.',
    paragraph2:
      'Kami percaya bahwa kekuatan sejati tidak perlu dipertontonkan. Pengaruh dibangun secara diam-diam, kepercayaan dijaga dengan konsistensi, dan setiap langkah memiliki tujuan.',
    stats: [
      { label: 'Organization', value: 'NMM', accent: true },
      { label: 'Culture', value: 'City Gangster', accent: false },
      { label: 'City', value: 'Vice Side', accent: false },
      { label: 'Current Base', value: 'Las Venturas', accent: true },
    ],
  },
  story: {
    eyebrow: '02 / The Chronicles',
    titlePrefix: 'OUR',
    titleAccent: 'STORY.',
    subtitle: 'Every empire has an origin. Every legacy has a story. This is the story of No Mercy Mob.',
    chapter1: {
      number: '01',
      badge: 'The Beginning',
      eyebrow: 'Chapter One',
      titleTop: 'Background',
      titleAccent: '& Origin.',
      paragraphs: [
        'No Mercy Mob lahir dari jalanan, bukan dari meja rapat. Kami dibesarkan di blok-blok keras Las Venturas, tempat satu-satunya hukum adalah respect dan siapa yang mampu bertahan sampai besok pagi.',
        'Sejak kecil kami sudah tahu rasanya lapar, takut, dan harus berdiri sendiri. Kami bukan anak-anak yang mencari perhatian. Kami sudah berdarah untuk nama ini sebelum punya nama.',
        'Dari situ kami belajar satu hal: kesetiaan ke crew lebih berharga dari apa pun, dan yang menusuk dari belakang tidak akan pernah lupa rasanya ditinggalkan saat dibutuhkan.',
      ],
      imageUrl:
        'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?q=85&w=1200&auto=format&fit=crop',
    },
    chapter2: {
      number: '02',
      badge: 'A New Beginning',
      eyebrow: 'Chapter Two',
      titleTop: 'The Takeover',
      titleAccent: '& Expansion.',
      paragraphs: [
        'Perang antar-geng yang makin panas memaksa High Command No Mercy Mob mengambil langkah: berhenti bertahan dan mulai memperluas wilayah.',
        'Yang ikut bersama kami hanya mereka yang benar-benar setia, dan senjata yang masih bisa dipakai. Kami ambil sebuah rumah di pinggiran kota, dekat jalan utama, supaya setiap mobil yang lewat bisa kami pantau dari balik pagar.',
        'Ini bukan tempat untuk bersantai. Ini wilayah yang harus kami rebut jalan demi jalan, dan kami tidak akan mundur sebelum mendapatkannya.',
      ],
      imageUrl:
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=85&w=1600&auto=format&fit=crop',
    },
    chapter3: {
      eyebrow: 'Chapter Three',
      titleTop: 'Current',
      titleAccent: 'Objective.',
      paragraphs: [
        'Di Vice Side, kami tidak langsung menyerang. Kami mulai dari bawah: jalan demi jalan, blok demi blok, sambil mengamati siapa yang lemah dan siapa yang berbahaya.',
        'Setiap orang yang lewat di wilayah kami harus tahu siapa yang memegang jalan ini. Yang berani mendekat akan kami sambut, yang berani melawan akan kami ajari artinya kalah.',
      ],
      quote: '"New blocks. New streets. No mercy."',
    },
  },
  command: {
    eyebrow: '03 / The Leadership',
    titlePrefix: 'HIGH',
    titleAccent: 'COMMAND.',
    subtitle: 'Four figures. One vision. The leadership responsible for the future of No Mercy Mob.',
    viewAllBtnText: 'View All Members →',
    footnote: '* Portrait images can be managed dynamically through the Admin Dashboard.',
  },
  territory: {
    eyebrow: '04 / New Territory',
    titleTop: 'LAS',
    titleAccent: 'VENTURAS.',
    description: 'From the blocks of Las Venturas to every street in Vice Side. Our territory keeps growing.',
    badgeText: 'Current Operational Base',
    watermark: 'NMM',
    bgImageUrl:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=85&w=1600&auto=format&fit=crop',
    zones: [
      {
        name: 'Suburban Compound',
        tag: 'HQ & Safe House',
        description:
          'Rumah di pinggiran kota yang menjadi pusat komando High Command serta tempat pertemuan tertutup crew.',
      },
      {
        name: 'Venturas Freight Yard',
        tag: 'Logistics Front',
        description:
          'Gudang dan jalur transit ekspor-impor yang menjadi kedok legal pergerakan armada serta distribusi barang geng.',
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
    ctaText: 'Join No Mercy Mob',
    helperText: 'View Requirements & Contact High Command',
  },
  joinModal: {
    eyebrow: 'Recruitment Protocol',
    title: 'EARN YOUR PLACE',
    subtitle: 'Pastikan seluruh persyaratan di bawah ini terpenuhi sebelum menghubungi pihak rekrutmen kami.',
    requirementsTitle: 'Gang Requirements',
    requirements: [
      'Level 4+',
      'Mau Belajar Bersama',
      'Bisa Mengikuti Arahan Petinggi',
      'Memiliki Solidaritas Tinggi',
      'Mudah Berbaur dengan Orang Lain / Sesama Anggota',
      'Rajin Setoran',
      'Sangat Aktif di Kota / DC / WA',
      'Paham Behaviour Gangster',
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
    titleTop: 'GANG',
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
    copyright: '© 2026 No Mercy Mob',
    subtext: 'A Gangster Organization — Vice Side',
    motto: 'Loyalty Above Everything.',
    discordLabel: 'Official Discord ↗',
    discordUrl: 'https://dsc.gg/lossiniestros',
  },
  seo: {
    siteTitle: 'No Mercy Mob — NMM | Vice Side',
    metaDescription:
      'No Mercy Mob. Street gang from Las Venturas, Vice Side Roleplay.',
    keywords: 'No Mercy Mob, NMM, GTA SAMP Roleplay, Vice Side, Las Venturas, Gangster, Faction Profile',
    canonicalBaseUrl: 'https://lossiniestros.vercel.app',
    ogTitle: 'NO MERCY MOB — Street Gangster | Vice Side',
    ogDescription:
      'Power is built through discipline. Loyalty is our foundation. Legacy is our destination.',
    ogSiteName: 'No Mercy Mob',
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
    bio: `### Supreme Authority\n\n**Mateo Mendoza** adalah arsitek utama di balik ekspansi wilayah dari blok Las Venturas ke seluruh Vice Side.\n\n- Mengendalikan strategi diplomasi tingkat tinggi dan ekspansi bisnis properti.\n- Tidak pernah bertindak gegabah; setiap keputusan dihitung demi stabilitas jangka panjang.\n\n> *"Kekuasaan sejati tidak berteriak. Ia bekerja dalam diam dan memastikan semua pihak tunduk pada aturan."*`,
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
    bio: `### Tactical & Field Commander\n\nBertanggung jawab atas disiplin internal, pengamanan mansion, dan pengawalan jalur distribusi utama.\n\n- Memimpin unit taktis saat negosiasi berisiko tinggi.\n- Menegakkan kode etik geng tanpa kompromi bagi siapa pun yang melanggar.`,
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
    bio: `### Gatekeeper of No Mercy Mob\n\nMenyaring kandidat baru di Vice Side, melakukan verifikasi latar belakang, dan memastikan hanya individu loyal yang masuk ke lingkar dalam.\n\n- Mengawasi masa orientasi *Asociado* baru.\n- Mengelola jaringan informasi jalanan dan intelijen kota.`,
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
    bio: `Mengatur armada pengiriman dan gudang transit komoditas legal maupun ilegal yang beroperasi di bawah perusahaan samaran *Venturas Freight Co.*`,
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
    bio: `Penjaga gerbang perimeter mansion suburban dan koordinator patroli malam. Loyal sejak masa awal geng di Las Venturas.`,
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

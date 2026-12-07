import { api } from "../services/api";

export const  storeProfile = {
  appName: 'SembakoTrack',
  storeName: 'Toko Bapak Affan',
  ownerName: 'Bapak Affan',
  roleLabel: 'Pemilik Toko',
  initials: 'BA',
};

export const dashboardSummary = {
  greetingTitle: 'Selamat pagi, Pak Affan',
  greetingDateBadge: 'Minggu, 22 November 2026',
  greetingSubtitle: 'Ada 12 barang yang perlu diperiksa hari ini. Cek dulu sebelum toko buka, ya.',
  topbarDateLabel: 'Jumat, 20 Nov 2026',
  quickCounts: {
    aman: 116,
    mendekati: 9,
    kadaluwarsa: 3,
  },
  mainStats: [
    {
      id: 'jenis-barang',
      label: 'Jenis Barang',
      value: 128,
      tone: 'green',
      targetRoute: '/data-barang',
    },
    {
      id: 'barang-masuk',
      label: 'Barang Masuk',
      value: 412,
      tone: 'blue',
      targetRoute: '/barang-masuk',
    },
    {
      id: 'barang-keluar',
      label: 'Barang Keluar',
      value: 286,
      tone: 'violet',
      targetRoute: '/barang-keluar',
    },
    {
      id: 'perlu-diperiksa',
      label: 'Perlu Diperiksa',
      value: 12,
      tone: 'amber',
      targetRoute: '/kadaluwarsa',
    },
  ],
};

export const dailyFlowChart = [
  { day: 'Sen', masuk: 18, keluar: 12 },
  { day: 'Sel', masuk: 28, keluar: 11 },
  { day: 'Rab', masuk: 14, keluar: 20 },
  { day: 'Kam', masuk: 38, keluar: 17 },
  { day: 'Jum', masuk: 22, keluar: 18 },
  { day: 'Sab', masuk: 16, keluar: 11 },
  { day: 'Min', masuk: 26, keluar: 13 },
];

export const expiryBreakdown = {
  percentageLabel: '91%',
  captionLabel: 'stok aman',
  totalLabel: '128 jenis barang',
  items: [
    { key: 'aman', label: 'Aman', countText: '116 barang' },
    { key: 'mendekati', label: 'Mendekati', countText: '9 barang' },
    { key: 'kadaluwarsa', label: 'Kadaluwarsa', countText: '3 barang' },
  ],
};

export const dashboardNeedsAttention = [
  {
    id: 'BRG-047',
    name: 'Susu Kental Manis 370 g',
    meta: '12 kaleng · exp. 18 Nov',
    remaining: 'Lewat 4 hari',
    status: 'Kadaluwarsa',
  },
  {
    id: 'BRG-052',
    name: 'Sosis Siap Makan',
    meta: '5 bungkus · exp. 20 Nov',
    remaining: 'Lewat 2 hari',
    status: 'Kadaluwarsa',
  },
  {
    id: 'BRG-053',
    name: 'Roti Tawar Kupas',
    meta: '10 bungkus · exp. 25 Nov',
    remaining: '3 hari lagi',
    status: 'Mendekati',
  },
  {
    id: 'BRG-021',
    name: 'Kecap Manis 520 ml',
    meta: '18 botol · exp. 29 Nov',
    remaining: '7 hari lagi',
    status: 'Mendekati',
  },
  {
    id: 'BRG-033',
    name: 'Mi Instan Goreng',
    meta: '40 bungkus · exp. 6 Des',
    remaining: '13 hari lagi',
    status: 'Mendekati',
  },
];

export const dashboardRecentActivities = [
  {
    id: 'ACT-1',
    title: 'Beras Ramos 5 kg',
    subtitle: 'Masuk · +20 karung',
    time: '08.15',
    direction: 'in',
  },
  {
    id: 'ACT-2',
    title: 'Minyak Goreng 2 L',
    subtitle: 'Keluar · -6 botol',
    time: '09.40',
    direction: 'out',
  },
  {
    id: 'ACT-3',
    title: 'Gula Pasir 1 kg',
    subtitle: 'Keluar · -10 bungkus',
    time: '10.05',
    direction: 'out',
  },
  {
    id: 'ACT-4',
    title: 'Mi Instan Goreng',
    subtitle: 'Masuk · +80 bungkus',
    time: '11.20',
    direction: 'in',
  },
  {
    id: 'ACT-5',
    title: 'Susu Kental Manis',
    subtitle: 'Ditarik · -12 kaleng',
    time: '14.10',
    direction: 'out',
  },
];

export const dataBarangChips = [
  { id: 'Semua', label: 'Semua', count: 128 },
  { id: 'Beras & Tepung', label: 'Beras & Tepung', count: 22 },
  { id: 'Makanan Instan', label: 'Makanan Instan', count: 31 },
  { id: 'Minyak & Gula', label: 'Minyak & Gula', count: 14 },
  { id: 'Minuman', label: 'Minuman', count: 26 },
  { id: 'Bumbu Dapur', label: 'Bumbu Dapur', count: 19 },
  { id: 'Susu & Roti', label: 'Susu & Roti', count: 16 },
];

export const dataBarangCategories = [
  'Beras & Tepung',
  'Makanan Instan',
  'Minyak & Gula',
  'Minuman',
  'Bumbu Dapur',
  'Susu & Roti',
];

export const dataBarangStatuses = [
  'Aman',
  'Mendekati',
  'Kadaluwarsa',
  'Tanpa Tanggal',
];

export const dataBarangItems = [
  {
    id: 'BRG-033',
    name: 'Mi Instan Goreng',
    code: 'BRG-033',
    category: 'Makanan Instan',
    stock: 120,
    unit: 'bungkus',
    expiryDate: '5 Des 2026',
    status: 'Mendekati',
  },
  {
    id: 'BRG-001',
    name: 'Beras Ramos 5 kg',
    code: 'BRG-001',
    category: 'Beras & Tepung',
    stock: 24,
    unit: 'karung',
    expiryDate: '12 Mei 2027',
    status: 'Aman',
  },
  {
    id: 'BRG-014',
    name: 'Garam Dapur 250 g',
    code: 'BRG-014',
    category: 'Bumbu Dapur',
    stock: 25,
    unit: 'bungkus',
    expiryDate: 'Tidak tertera',
    status: 'Tanpa Tanggal',
  },
  {
    id: 'BRG-008',
    name: 'Gula Pasir 1 kg',
    code: 'BRG-008',
    category: 'Minyak & Gula',
    stock: 50,
    unit: 'bungkus',
    expiryDate: '20 Jan 2027',
    status: 'Aman',
  },
  {
    id: 'BRG-021',
    name: 'Kecap Manis 520 ml',
    code: 'BRG-021',
    category: 'Bumbu Dapur',
    stock: 18,
    unit: 'botol',
    expiryDate: '29 Nov 2026',
    status: 'Mendekati',
  },
  {
    id: 'BRG-005',
    name: 'Minyak Goreng 2 L',
    code: 'BRG-005',
    category: 'Minyak & Gula',
    stock: 36,
    unit: 'botol',
    expiryDate: '3 Mar 2027',
    status: 'Aman',
  },
  {
    id: 'BRG-047',
    name: 'Susu Kental Manis 370 g',
    code: 'BRG-047',
    category: 'Susu & Roti',
    stock: 12,
    unit: 'kaleng',
    expiryDate: '18 Nov 2026',
    status: 'Kadaluwarsa',
  },
  {
    id: 'BRG-052',
    name: 'Sosis Siap Makan',
    code: 'BRG-052',
    category: 'Makanan Instan',
    stock: 5,
    unit: 'bungkus',
    expiryDate: '20 Nov 2026',
    status: 'Kadaluwarsa',
  },
  {
    id: 'BRG-053',
    name: 'Roti Tawar Kupas',
    code: 'BRG-053',
    category: 'Susu & Roti',
    stock: 10,
    unit: 'bungkus',
    expiryDate: '25 Nov 2026',
    status: 'Mendekati',
  },
  {
    id: 'BRG-002',
    name: 'Tepung Terigu 1 kg',
    code: 'BRG-002',
    category: 'Beras & Tepung',
    stock: 30,
    unit: 'bungkus',
    expiryDate: '8 Apr 2027',
    status: 'Aman',
  },
];

export const dataBarangDetails = {
  'BRG-033': {
    lastInDate: '22 Nov 2026',
    warningNote: 'Batch #1 akan kadaluwarsa dalam 13 hari. Jual lebih dulu.',
    batches: [
      {
        id: 'BATCH-1',
        label: 'Batch #1',
        entryDate: '6 Sep 2026',
        quantity: 40,
        unit: 'bungkus',
        expiryDate: '5 Des 2026',
        isExpiryHighlight: true,
        status: 'Mendekati',
      },
      {
        id: 'BATCH-2',
        label: 'Batch #2',
        entryDate: '22 Nov 2026',
        quantity: 80,
        unit: 'bungkus',
        expiryDate: '3 Feb 2027',
        isExpiryHighlight: false,
        status: 'Aman',
      },
    ],
    history: [
      {
        id: 'HIS-1',
        direction: 'in',
        deltaText: '+80 bungkus',
        timestamp: '22 Nov 2026 · 11.20',
        note: 'Exp. 3 Feb 2027',
      },
      {
        id: 'HIS-2',
        direction: 'out',
        deltaText: '-12 bungkus',
        timestamp: '21 Nov 2026 · 15.10',
        note: 'Terjual',
      },
      {
        id: 'HIS-3',
        direction: 'out',
        deltaText: '-8 bungkus',
        timestamp: '18 Nov 2026 · 10.00',
        note: 'Terjual',
      },
      {
        id: 'HIS-4',
        direction: 'in',
        deltaText: '+60 bungkus',
        timestamp: '6 Sep 2026 · 09.30',
        note: 'Exp. 5 Des 2026',
      },
    ],
  },
  'BRG-047': {
    lastInDate: '2 Sep 2026',
    warningNote: 'Batch ini sudah melewati tanggal kadaluwarsa. Segera tarik dari rak.',
    batches: [
      {
        id: 'BATCH-047-1',
        label: 'Batch #1',
        entryDate: '2 Sep 2026',
        quantity: 12,
        unit: 'kaleng',
        expiryDate: '18 Nov 2026',
        isExpiryHighlight: true,
        status: 'Kadaluwarsa',
      },
    ],
    history: [
      {
        id: 'HIS-047-1',
        direction: 'in',
        deltaText: '+12 kaleng',
        timestamp: '2 Sep 2026 · 10.00',
        note: 'Exp. 18 Nov 2026',
      },
    ],
  },
  'BRG-052': {
    lastInDate: '20 Okt 2026',
    warningNote: 'Batch ini sudah melewati tanggal kadaluwarsa.',
    batches: [
      {
        id: 'BATCH-052-1',
        label: 'Batch #1',
        entryDate: '20 Okt 2026',
        quantity: 5,
        unit: 'bungkus',
        expiryDate: '20 Nov 2026',
        isExpiryHighlight: true,
        status: 'Kadaluwarsa',
      },
    ],
    history: [
      {
        id: 'HIS-052-1',
        direction: 'in',
        deltaText: '+5 bungkus',
        timestamp: '20 Okt 2026 · 11.00',
        note: 'Exp. 20 Nov 2026',
      },
    ],
  },
  'BRG-053': {
    lastInDate: '22 Nov 2026',
    warningNote: 'Akan kadaluwarsa dalam 3 hari. Prioritaskan penjualan.',
    batches: [
      {
        id: 'BATCH-053-1',
        label: 'Batch #1',
        entryDate: '22 Nov 2026',
        quantity: 10,
        unit: 'bungkus',
        expiryDate: '25 Nov 2026',
        isExpiryHighlight: true,
        status: 'Mendekati',
      },
    ],
    history: [
      {
        id: 'HIS-053-1',
        direction: 'in',
        deltaText: '+10 bungkus',
        timestamp: '22 Nov 2026 · 09.10',
        note: 'Exp. 25 Nov 2026',
      },
    ],
  },
  'BRG-021': {
    lastInDate: '30 Agu 2026',
    warningNote: 'Akan kadaluwarsa dalam 7 hari. Jual lebih dulu.',
    batches: [
      {
        id: 'BATCH-021-1',
        label: 'Batch #1',
        entryDate: '30 Agu 2026',
        quantity: 18,
        unit: 'botol',
        expiryDate: '29 Nov 2026',
        isExpiryHighlight: true,
        status: 'Mendekati',
      },
    ],
    history: [
      {
        id: 'HIS-021-1',
        direction: 'in',
        deltaText: '+22 botol',
        timestamp: '30 Agu 2026 · 13.15',
        note: 'Exp. 29 Nov 2026',
      },
      {
        id: 'HIS-021-2',
        direction: 'out',
        deltaText: '-4 botol',
        timestamp: '21 Nov 2026 · 16.45',
        note: 'Terjual',
      },
    ],
  },
};

export const barangMasukTodayList = [
  {
    id: 'IN-TODAY-1',
    name: 'Beras Ramos 5 kg',
    subtitle: '+20 karung · exp. 12 Mei 2027',
    time: '08.15',
  },
  {
    id: 'IN-TODAY-2',
    name: 'Gula Pasir 1 kg',
    subtitle: '+30 bungkus · exp. 20 Jan 2027',
    time: '08.40',
  },
  {
    id: 'IN-TODAY-3',
    name: 'Roti Tawar Kupas',
    subtitle: '+10 bungkus · exp. 25 Nov 2026',
    time: '09.10',
  },
];

export const barangKeluarBatchesByProduct = {
  'BRG-005': {
    priorityLabel: 'Batch 2 Okt',
    batches: [
      {
        id: 'OUT-B-1',
        title: 'Batch 2 Okt 2026',
        meta: '12 botol · exp. 3 Mar 2027',
        quantity: 12,
        isPriority: true,
      },
      {
        id: 'OUT-B-2',
        title: 'Batch 15 Nov 2026',
        meta: '24 botol · exp. 9 Jun 2027',
        quantity: 24,
        isPriority: false,
      },
    ],
  },
};

export const barangKeluarTodayList = [
  {
    id: 'OUT-TODAY-1',
    name: 'Minyak Goreng 2 L',
    meta: 'Terjual · 09.40',
    delta: '-6 botol',
    tone: 'violet',
  },
  {
    id: 'OUT-TODAY-2',
    name: 'Gula Pasir 1 kg',
    meta: 'Terjual · 10.05',
    delta: '-10 bungkus',
    tone: 'violet',
  },
  {
    id: 'OUT-TODAY-3',
    name: 'Telur Ayam',
    meta: 'Terjual · 13.30',
    delta: '-3 kg',
    tone: 'violet',
  },
  {
    id: 'OUT-TODAY-4',
    name: 'Susu Kental Manis',
    meta: 'Kadaluwarsa · 14.10',
    delta: '-12 kaleng',
    tone: 'red',
  },
];

export const kadaluwarsaSummaryCards = [
  {
    id: 'Aman',
    label: 'Aman',
    count: 116,
    tone: 'green',
    points: '2,22 14,17 26,19 38,10 50,12 62,4',
  },
  {
    id: 'Mendekati',
    label: 'Mendekati',
    count: 9,
    tone: 'amber',
    points: '2,20 14,15 26,18 38,9 50,13 62,5',
  },
  {
    id: 'Kadaluwarsa',
    label: 'Kadaluwarsa',
    count: 3,
    tone: 'red',
    points: '2,5 14,11 26,8 38,16 50,12 62,21',
  },
  {
    id: 'Tanpa Tanggal',
    label: 'Tanpa Tanggal',
    count: 14,
    tone: 'blue',
    points: '2,21 14,18 26,14 38,15 50,8 62,4',
  },
];

export const kadaluwarsaFilterChips = [
  { id: 'Semua', label: 'Semua', count: 142 },
  { id: 'Kadaluwarsa', label: 'Kadaluwarsa', count: 3 },
  { id: 'Mendekati', label: 'Mendekati', count: 9 },
  { id: 'Aman', label: 'Aman', count: 116 },
  { id: 'Tanpa Tanggal', label: 'Tanpa Tanggal', count: 14 },
];

export const kadaluwarsaBatchRows = [
  {
    id: 'BCH-001',
    productId: 'BRG-047',
    name: 'Susu  Manis 370 g',
    category: 'Susu & Roti',
    entryDate: '2 Sep 2026',
    quantity: 12,
    unit: 'kaleng',
    expiryDate: '18 Nov 2026',
    remainingText: 'Lewat 4 hari',
    remainingTone: 'danger',
    progressPercent: 100,
    status: 'Kadaluwarsa',
  },
  {
    id: 'BCH-002',
    productId: 'BRG-033',
    name: 'Sosis Siap Makan',
    category: 'Makanan Instan',
    entryDate: '20 Okt 2026',
    quantity: 5,
    unit: 'bungkus',
    expiryDate: '20 Nov 2026',
    remainingText: 'Lewat 2 hari',
    remainingTone: 'danger',
    progressPercent: 100,
    status: 'Kadaluwarsa',
  },
  {
    id: 'BCH-003',
    productId: 'BRG-002',
    name: 'Roti Tawar Kupas',
    category: 'Susu & Roti',
    entryDate: '14 Nov 2026',
    quantity: 6,
    unit: 'bungkus',
    expiryDate: '21 Nov 2026',
    remainingText: 'Lewat 1 hari',
    remainingTone: 'danger',
    progressPercent: 100,
    status: 'Kadaluwarsa',
  },
  {
    id: 'BCH-004',
    productId: 'BRG-002',
    name: 'Tepung Terigu 1 kg',
    category: 'Beras & Tepung',
    entryDate: '22 Nov 2026',
    quantity: 10,
    unit: 'bungkus',
    expiryDate: '25 Nov 2026',
    remainingText: '3 hari lagi',
    remainingTone: 'warning',
    progressPercent: 22,
    status: 'Mendekati',
  },
  {
    id: 'BCH-005',
    productId: 'BRG-021',
    name: 'Kecap Manis 520 ml',
    category: 'Bumbu Dapur',
    entryDate: '30 Agu 2026',
    quantity: 18,
    unit: 'botol',
    expiryDate: '29 Nov 2026',
    remainingText: '7 hari lagi',
    remainingTone: 'warning',
    progressPercent: 36,
    status: 'Mendekati',
  },
  {
    id: 'BCH-006',
    productId: 'BRG-033',
    name: 'Mi Instan Goreng',
    category: 'Makanan Instan',
    entryDate: '6 Sep 2026',
    quantity: 40,
    unit: 'bungkus',
    expiryDate: '5 Des 2026',
    remainingText: '13 hari lagi',
    remainingTone: 'warning',
    progressPercent: 52,
    status: 'Mendekati',
  },
  {
    id: 'BCH-007',
    productId: 'BRG-008',
    name: 'Gula Pasir 1 kg',
    category: 'Minyak & Gula',
    entryDate: '21 Nov 2026',
    quantity: 15,
    unit: 'bungkus',
    expiryDate: '14 Des 2026',
    remainingText: '22 hari lagi',
    remainingTone: 'warning',
    progressPercent: 72,
    status: 'Mendekati',
  },
  {
    id: 'BCH-008',
    productId: 'BRG-001',
    name: 'Beras Ramos 5 kg',
    category: 'Beras & Tepung',
    entryDate: '22 Nov 2026',
    quantity: 20,
    unit: 'karung',
    expiryDate: '12 Mei 2027',
    remainingText: '171 hari lagi',
    remainingTone: 'success',
    progressPercent: 24,
    status: 'Aman',
  },
  {
    id: 'BCH-009',
    productId: 'BRG-014',
    name: 'Garam Dapur 250 g',
    category: 'Bumbu Dapur',
    entryDate: '10 Nov 2026',
    quantity: 25,
    unit: 'bungkus',
    expiryDate: 'Tidak tertera',
    remainingText: '—',
    remainingTone: 'none',
    progressPercent: 0,
    status: 'Tanpa Tanggal',
  },
];

export const riwayatPeriodeOptions = [
  {
    id: '16-22-nov-2026',
    label: '16 – 22 Nov 2026',
    total: 48,
    masuk: 18,
    keluar: 30,
  },
  {
    id: '9-15-nov-2026',
    label: '9 – 15 Nov 2026',
    total: 36,
    masuk: 14,
    keluar: 22,
  },
  {
    id: '2-8-nov-2026',
    label: '2 – 8 Nov 2026',
    total: 41,
    masuk: 19,
    keluar: 22,
  },
];

export const riwayatTransaksiGroups = [
  {
    id: 'GRP-TODAY',
    dateHeading: 'Hari ini · Minggu, 22 Nov 2026',
    items: [
      {
        id: 'TRX-LOG-1',
        time: '14.10',
        name: 'Susu Kental Manis 370 g',
        code: 'BRG-047',
        type: 'Keluar',
        quantityText: '-12 kaleng',
        quantityTone: 'danger',
        endingStock: '0 kaleng',
        note: 'Kadaluwarsa, ditarik dari rak',
        noteTone: 'danger',
      },
      {
        id: 'TRX-LOG-2',
        time: '13.30',
        name: 'Telur Ayam',
        code: 'BRG-090',
        type: 'Keluar',
        quantityText: '-3 kg',
        quantityTone: 'violet',
        endingStock: '22 kg',
        note: 'Terjual',
        noteTone: 'muted',
      },
      {
        id: 'TRX-LOG-3',
        time: '11.20',
        name: 'Mi Instan Goreng',
        code: 'BRG-033',
        type: 'Masuk',
        quantityText: '+80 bungkus',
        quantityTone: 'blue',
        endingStock: '120 bungkus',
        note: 'Exp. 3 Feb 2027',
        noteTone: 'muted',
      },
      {
        id: 'TRX-LOG-4',
        time: '10.05',
        name: 'Gula Pasir 1 kg',
        code: 'BRG-008',
        type: 'Keluar',
        quantityText: '-10 bungkus',
        quantityTone: 'violet',
        endingStock: '50 bungkus',
        note: 'Terjual',
        noteTone: 'muted',
      },
      {
        id: 'TRX-LOG-5',
        time: '09.40',
        name: 'Minyak Goreng 2 L',
        code: 'BRG-005',
        type: 'Keluar',
        quantityText: '-6 botol',
        quantityTone: 'violet',
        endingStock: '36 botol',
        note: 'Terjual',
        noteTone: 'muted',
      },
      {
        id: 'TRX-LOG-6',
        time: '08.15',
        name: 'Beras Ramos 5 kg',
        code: 'BRG-001',
        type: 'Masuk',
        quantityText: '+20 karung',
        quantityTone: 'blue',
        endingStock: '24 karung',
        note: 'Exp. 12 Mei 2027',
        noteTone: 'muted',
      },
    ],
  },
  {
    id: 'GRP-YESTERDAY',
    dateHeading: 'Kemarin · Sabtu, 21 Nov 2026',
    items: [
      {
        id: 'TRX-LOG-7',
        time: '16.45',
        name: 'Kecap Manis 520 ml',
        code: 'BRG-021',
        type: 'Keluar',
        quantityText: '-4 botol',
        quantityTone: 'violet',
        endingStock: '18 botol',
        note: 'Terjual',
        noteTone: 'muted',
      },
      {
        id: 'TRX-LOG-8',
        time: '09.00',
        name: 'Teh Celup isi 25',
        code: 'BRG-074',
        type: 'Masuk',
        quantityText: '+15 kotak',
        quantityTone: 'blue',
        endingStock: '15 kotak',
        note: 'Exp. 14 Des 2026',
        noteTone: 'muted',
      },
    ],
  },
];

export const laporanPeriodData = {
  'Minggu ini': {
    topSubtitle: '5 barang paling banyak keluar minggu ini',
    soldCount: 286,
    topProduct: 'Mi Instan',
    profitRateLabel: '7,5%',
    modalShare: 60,
    familyShare: 40,
    topItems: [
      {
        rank: 1,
        name: 'Mi Instan Goreng',
        amountText: '64 bungkus',
        barPercent: 52,
      },
      {
        rank: 2,
        name: 'Minyak Goreng 2 L',
        amountText: '48 botol',
        barPercent: 39,
      },
      {
        rank: 3,
        name: 'Gula Pasir 1 kg',
        amountText: '41 bungkus',
        barPercent: 33,
      },
      {
        rank: 4,
        name: 'Beras Ramos 5 kg',
        amountText: '33 karung',
        barPercent: 27,
      },
      {
        rank: 5,
        name: 'Telur Ayam',
        amountText: '29 kg',
        barPercent: 24,
      },
    ],
  },
  'Bulan ini': {
    topSubtitle: '5 barang paling banyak keluar bulan ini',
    soldCount: 1140,
    topProduct: 'Mi Instan',
    profitRateLabel: '8,2%',
    modalShare: 65,
    familyShare: 35,
    topItems: [
      {
        rank: 1,
        name: 'Mi Instan Goreng',
        amountText: '250 bungkus',
        barPercent: 60,
      },
      {
        rank: 2,
        name: 'Minyak Goreng 2 L',
        amountText: '190 botol',
        barPercent: 46,
      },
      {
        rank: 3,
        name: 'Gula Pasir 1 kg',
        amountText: '165 bungkus',
        barPercent: 40,
      },
      {
        rank: 4,
        name: 'Beras Ramos 5 kg',
        amountText: '128 karung',
        barPercent: 31,
      },
      {
        rank: 5,
        name: 'Telur Ayam',
        amountText: '112 kg',
        barPercent: 27,
      },
    ],
  },
  '3 bulan': {
    topSubtitle: '5 barang paling banyak keluar dalam 3 bulan',
    soldCount: 3290,
    topProduct: 'Mi Instan',
    profitRateLabel: '7,8%',
    modalShare: 60,
    familyShare: 40,
    topItems: [
      {
        rank: 1,
        name: 'Mi Instan Goreng',
        amountText: '740 bungkus',
        barPercent: 65,
      },
      {
        rank: 2,
        name: 'Minyak Goreng 2 L',
        amountText: '560 botol',
        barPercent: 49,
      },
      {
        rank: 3,
        name: 'Gula Pasir 1 kg',
        amountText: '485 bungkus',
        barPercent: 42,
      },
      {
        rank: 4,
        name: 'Beras Ramos 5 kg',
        amountText: '390 karung',
        barPercent: 34,
      },
      {
        rank: 5,
        name: 'Telur Ayam',
        amountText: '335 kg',
        barPercent: 29,
      },
    ],
  },
};

export const defaultStoreSettings = {
  storeName: 'Toko Sembako Pak Affan',
  ownerName: 'Bapak Affan',
  address: 'Jl. Pemuda No. 10, Rawamangun, Jakarta Timur',
  nearExpiryDays: 30,
  showDashboardWarning: true,
  markNoExpiryItems: true,
  pickNearestBatchFirst: true,
  notifyInApp: false,
  username: 'affan.sembako',
};

export const dummyProducts = [
  {
    id: 'BRG-001',
    name: 'Beras Premium 5 kg',
    category: 'Beras',
    stock: 24,
    unit: 'karung',
    expiryDate: '2027-04-15',
    status: 'Aman',
  },
  {
    id: 'BRG-002',
    name: 'Minyak Goreng Kemasan 2 L',
    category: 'Minyak',
    stock: 15,
    unit: 'pouch',
    expiryDate: '2026-12-05',
    status: 'Mendekati',
  },
  {
    id: 'BRG-003',
    name: 'Gula Pasir Putih 1 kg',
    category: 'Gula & Bumbu',
    stock: 8,
    unit: 'kg',
    expiryDate: '2026-10-10',
    status: 'Kadaluwarsa',
  },
];

export const dummyStockHistory = [
  {
    id: 'TRX-001',
    productName: 'Beras Premium 5 kg',
    type: 'Masuk',
    quantity: 10,
    date: '2026-11-22',
  },
  {
    id: 'TRX-002',
    productName: 'Minyak Goreng Kemasan 2 L',
    type: 'Keluar',
    quantity: 5,
    date: '2026-11-22',
  },
];
// Mengubah timestamp UTC dari SQLite ("YYYY-MM-DD HH:MM:SS") ke objek Date lokal WIB
function parseSqliteUtcDate(rawDateTime) {
  if (!rawDateTime) return null;
  // Jika belum ada penanda zona waktu, tambahkan 'Z' agar dianggap UTC lalu otomatis dikonversi ke jam lokal (WIB)
  const isoString = rawDateTime.includes('T')
    ? rawDateTime
    : `${rawDateTime.replace(' ', 'T')}Z`;
  const parsed = new Date(isoString);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatWibTime(rawDateTime) {
  const date = parseSqliteUtcDate(rawDateTime);
  if (!date) return '-';
  return date
    .toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(':', '.');
}

function formatWibDateKey(rawDateTime) {
  const date = parseSqliteUtcDate(rawDateTime);
  if (!date) return 'Tanpa Tanggal';
  // Menghasilkan YYYY-MM-DD sesuai tanggal WIB (bukan tanggal UTC)
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
}

export async function fetchDashboardData() {
  const [dashRes, batchRes, movRes, settingsRes] = await Promise.allSettled([
    api.getDashboard(),
    api.getExpiryBatches(),
    api.getStockMovements(),
    fetchSettingsData(),
  ]);

  const data =
    dashRes.status === 'fulfilled' ? dashRes.value?.data || dashRes.value || {} : {};
  const rawBatches =
    batchRes.status === 'fulfilled'
      ? Array.isArray(batchRes.value?.data)
        ? batchRes.value.data
        : Array.isArray(batchRes.value)
          ? batchRes.value
          : []
      : [];
  const rawMovements =
    movRes.status === 'fulfilled'
      ? Array.isArray(movRes.value?.data)
        ? movRes.value.data
        : Array.isArray(movRes.value)
          ? movRes.value
          : []
      : [];

  const summary = data.summary || {};
  const exp = data.expiryBreakdown || {};
  const nearDays = Number(
    settingsRes.status === 'fulfilled' && settingsRes.value?.settings?.nearExpiryDays
      ? settingsRes.value.settings.nearExpiryDays
      : defaultStoreSettings?.nearExpiryDays || 30
  );
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Hitung cadangan daftar "Perlu Diperiksa" dari batch aktif jika attentionItems backend kosong
  const computedAttention = [];
  rawBatches
    .filter((b) => Number(b.quantity ?? b.remainingQuantity ?? 0) > 0)
    .forEach((b, idx) => {
      if (!b.expiryDate || b.expiryDate === 'Tidak tertera') return;
      const parsed = new Date(b.expiryDate);
      if (Number.isNaN(parsed.getTime())) return;

      const targetDay = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
      const diffDays = Math.round((targetDay - startToday) / (1000 * 60 * 60 * 24));
      const qty = Number(b.quantity ?? b.remainingQuantity ?? 0);
      const unit = b.unit || 'pcs';

      if (diffDays < 0) {
        computedAttention.push({
          id: b.productCode || String(b.productId || idx),
          name: b.productName || b.name || 'Barang',
          meta: `${qty} ${unit} · exp. ${formatExpiryLabelId(b.expiryDate)}`,
          remaining: `Lewat ${Math.abs(diffDays)} hari`,
          status: 'Kadaluwarsa',
          sortDays: diffDays,
        });
      } else if (diffDays <= nearDays) {
        computedAttention.push({
          id: b.productCode || String(b.productId || idx),
          name: b.productName || b.name || 'Barang',
          meta: `${qty} ${unit} · exp. ${formatExpiryLabelId(b.expiryDate)}`,
          remaining: diffDays === 0 ? 'Hari ini' : `${diffDays} hari lagi`,
          status: 'Mendekati',
          sortDays: diffDays,
        });
      }
    });

  computedAttention.sort((a, b) => a.sortDays - b.sortDays);

  const mappedAttention =
    Array.isArray(data.attentionItems) && data.attentionItems.length > 0
      ? data.attentionItems.map((item) => ({
          id: item.productCode || String(item.productId || item.id),
          name: item.productName || item.name,
          meta: `${item.quantity || 0} ${item.unit || ''} · exp. ${formatExpiryLabelId(item.expiryDate)}`.trim(),
          remaining: item.remainingText || item.remaining || '-',
          status: item.status === 'Kedaluwarsa' ? 'Kadaluwarsa' : item.status || 'Mendekati',
        }))
      : computedAttention.slice(0, 5);

  // Petakan aktivitas terbaru
  const sourceActivities =
    Array.isArray(data.recentActivities) && data.recentActivities.length > 0
      ? data.recentActivities
      : rawMovements.slice(0, 5);

  const mappedActivities = sourceActivities.slice(0, 5).map((act, idx) => {
    const isIn = act.movementType === 'Masuk';
    const delta = Number(act.quantityDelta ?? act.quantity ?? 0);
    const sign = delta > 0 ? `+${delta}` : `${delta}`;
    const timePart = formatWibTime(act.occurredAt || act.createdAt);
    return {
      id: `ACT-${act.id || idx}`,
      title: act.productName || 'Barang',
      subtitle: `${act.movementType} · ${sign} ${act.unit || ''}`.trim(),
      time: timePart,
      direction: isIn ? 'in' : 'out',
    };
  });

  const amanCount = exp.Aman ?? 0;
  const mendekatiCount = exp.Mendekati ?? 0;
  const kadaluwarsaCount = exp.Kedaluwarsa ?? 0;
  const totalJenis = summary.totalProducts ?? 0;
  const needAttention =
    mappedAttention.length > 0 ? Math.max(summary.needAttentionCount ?? 0, mappedAttention.length) : 0;

  const safePercent = totalJenis > 0 ? Math.round((amanCount / totalJenis) * 100) : 100;

  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const chartMap = {
    Sen: { day: 'Sen', masuk: 0, keluar: 0 },
    Sel: { day: 'Sel', masuk: 0, keluar: 0 },
    Rab: { day: 'Rab', masuk: 0, keluar: 0 },
    Kam: { day: 'Kam', masuk: 0, keluar: 0 },
    Jum: { day: 'Jum', masuk: 0, keluar: 0 },
    Sab: { day: 'Sab', masuk: 0, keluar: 0 },
    Min: { day: 'Min', masuk: 0, keluar: 0 },
  };

  if (Array.isArray(data.dailyFlow)) {
    data.dailyFlow.forEach((row) => {
      const d = new Date(row.date);
      if (!Number.isNaN(d.getTime())) {
        const dayLabel = dayNames[d.getDay()];
        if (chartMap[dayLabel]) {
          chartMap[dayLabel].masuk += row.stockIn || 0;
          chartMap[dayLabel].keluar += row.stockOut || 0;
        }
      }
    });
  }

  const ownerName =
    settingsRes.status === 'fulfilled' && settingsRes.value?.settings?.ownerName
      ? settingsRes.value.settings.ownerName
      : defaultStoreSettings.ownerName;

  const nowDate = new Date();
  const currentHour = nowDate.getHours();
  const timeGreeting =
    currentHour < 11
      ? 'Selamat pagi'
      : currentHour < 15
        ? 'Selamat siang'
        : currentHour < 18
          ? 'Selamat sore'
          : 'Selamat malam';

  const todayFullDate = nowDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return {
    dashboardSummary: {
      ...dashboardSummary,
      greetingTitle: `${timeGreeting}, ${ownerName}`,
      greetingDateBadge: todayFullDate,
      greetingSubtitle:
        needAttention > 0
          ? `Ada ${needAttention} barang yang perlu diperiksa hari ini. Cek dulu sebelum toko buka, ya.`
          : 'Semua stok dalam kondisi aman hari ini. Tidak ada barang mendekati kedaluwarsa.',
      quickCounts: {
        aman: amanCount,
        mendekati: mendekatiCount,
        kadaluwarsa: kadaluwarsaCount,
      },
      mainStats: [
        { id: 'jenis-barang', label: 'Jenis Barang', value: totalJenis, tone: 'green', targetRoute: '/data-barang' },
        { id: 'barang-masuk', label: 'Barang Masuk', value: summary.totalStockIn ?? 0, tone: 'blue', targetRoute: '/barang-masuk' },
        { id: 'barang-keluar', label: 'Barang Keluar', value: summary.totalStockOut ?? 0, tone: 'violet', targetRoute: '/barang-keluar' },
        { id: 'perlu-diperiksa', label: 'Perlu Diperiksa', value: needAttention, tone: 'amber', targetRoute: '/kadaluwarsa' },
      ],
    },
    dailyFlowChart: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => chartMap[d]),
    expiryBreakdown: {
      percentageLabel: `${safePercent}%`,
      captionLabel: 'stok aman',
      totalLabel: `${totalJenis} jenis barang`,
      items: [
        { key: 'aman', label: 'Aman', countText: `${amanCount} barang` },
        { key: 'mendekati', label: 'Mendekati', countText: `${mendekatiCount} barang` },
        { key: 'kadaluwarsa', label: 'Kadaluwarsa', countText: `${kadaluwarsaCount} barang` },
      ],
    },
    dashboardNeedsAttention: mappedAttention,
    dashboardRecentActivities: mappedActivities,
  };
}

// Helper menghitung jumlah per kategori dari data SQLite asli
export function buildDataBarangChips(items = []) {
  return [
    { id: 'Semua', label: 'Semua', count: items.length },
    ...dataBarangCategories.map((cat) => ({
      id: cat,
      label: cat,
      count: items.filter((item) => item.category === cat).length,
    })),
  ];
}

function formatExpiryLabelId(rawDate) {
  if (!rawDate || rawDate === 'Tidak tertera') return 'Tidak tertera';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(rawDate).trim());
  if (!match) return String(rawDate);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${Number(match[3])} ${months[Number(match[2]) - 1] || match[2]} ${match[1]}`;
}

function getExpiryStatusFromDate(rawDate, nearDays = 30) {
  if (!rawDate || rawDate === 'Tidak tertera') return 'Tanpa Tanggal';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return 'Aman';

  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDay = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const diffDays = Math.round((targetDay - startToday) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'Kadaluwarsa';
  if (diffDays <= nearDays) return 'Mendekati';
  return 'Aman';
}

export async function fetchDataBarangData() {
  const [prodRes, batchRes] = await Promise.all([
    api.getProducts(),
    api.getExpiryBatches().catch(() => ({ data: [] })),
  ]);

  const rawList = Array.isArray(prodRes?.data)
    ? prodRes.data
    : Array.isArray(prodRes?.data?.products)
      ? prodRes.data.products
      : Array.isArray(prodRes)
        ? prodRes
        : [];

  const rawBatches = Array.isArray(batchRes?.data)
    ? batchRes.data
    : Array.isArray(batchRes?.data?.batches)
      ? batchRes.data.batches
      : Array.isArray(batchRes)
        ? batchRes
        : [];

  // Kelompokkan batch aktif per productId untuk mencari kadaluwarsa terdekat
  const batchesByProductId = {};
  rawBatches.forEach((b) => {
    const pid = Number(b.productId);
    const qty = Number(b.quantity ?? b.remainingQuantity ?? 0);
    if (!pid || qty <= 0) return;

    if (!batchesByProductId[pid]) batchesByProductId[pid] = [];
    batchesByProductId[pid].push(b);
  });

  const nearDays = Number(defaultStoreSettings?.nearExpiryDays || 30);

  const items = rawList.map((item) => {
    const pid = Number(item.id);
    const activeBatches = batchesByProductId[pid] || [];

    // Urutkan batch yang punya tanggal kadaluwarsa dari yang paling dekat
    const validDatedBatches = activeBatches
      .filter((b) => b.expiryDate && b.expiryDate !== 'Tidak tertera')
      .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));

    const nearestRawDate =
      validDatedBatches[0]?.expiryDate ||
      (item.nearestExpiryDate && item.nearestExpiryDate !== 'Tidak tertera'
        ? item.nearestExpiryDate
        : item.expiryDate && item.expiryDate !== 'Tidak tertera'
          ? item.expiryDate
          : null);

    let resolvedStatus = 'Tanpa Tanggal';
    if (nearestRawDate) {
      resolvedStatus = getExpiryStatusFromDate(nearestRawDate, nearDays);
    } else if (activeBatches.length === 0 && item.status) {
      resolvedStatus = item.status === 'Kedaluwarsa' ? 'Kadaluwarsa' : item.status;
    }

    return {
      id: item.code || String(item.id),
      dbId: item.id,
      name: item.name,
      code: item.code || `BRG-${String(item.id).padStart(3, '0')}`,
      category: item.category || 'Beras & Tepung',
      stock: item.currentStock ?? item.stock ?? item.totalStock ?? 0,
      unit: item.unit || 'pcs',
      expiryDate: formatExpiryLabelId(nearestRawDate),
      status: resolvedStatus,
    };
  });

  return {
    items,
    chips: buildDataBarangChips(items),
  };
}
export async function fetchDetailBarangData(idParam) {
  let targetId = idParam;

  // Jika parameter URL berupa kode barang (misal "BRG-003"), cari ID angka aslinya dulu
  if (Number.isNaN(Number(idParam))) {
    const listRes = await api.getProducts();
    const rawList = listRes.data || listRes || [];
    const matched = rawList.find(
      (p) => p.code === idParam || String(p.id) === String(idParam)
    );
    if (matched) targetId = matched.id;
  }

  const res = await api.getProductById(targetId);
  const data = res.data || res || {};
  const product = data.product || data;

  const normalizedStatus =
    product.status === 'Kedaluwarsa' ? 'Kadaluwarsa' : product.status || 'Aman';

  const rawBatches = Array.isArray(data.batches) ? data.batches : [];
  const mappedBatches = rawBatches.map((b, idx) => {
    const bStatus =
      b.status === 'Kedaluwarsa' ? 'Kadaluwarsa' : b.status || 'Aman';
    return {
      id: b.id || `BATCH-${idx + 1}`,
      label: b.batchCode || `Batch #${idx + 1}`,
      entryDate: b.entryDate || (b.createdAt ? b.createdAt.slice(0, 10) : '-'),
      quantity: b.quantity ?? b.remainingQuantity ?? 0,
      unit: product.unit || 'pcs',
      expiryDate: b.expiryDate || 'Tidak tertera',
      isExpiryHighlight: bStatus === 'Mendekati' || bStatus === 'Kadaluwarsa',
      status: bStatus,
    };
  });

  const rawHistory = Array.isArray(data.movements || data.history)
    ? data.movements || data.history
    : [];
  const mappedHistory = rawHistory.map((h, idx) => {
    const isIn = h.movementType === 'Masuk' || h.direction === 'in';
    const delta = h.quantityDelta ?? h.quantity ?? 0;
    const sign = delta > 0 ? `+${delta}` : `${delta}`;
    return {
      id: h.id || `HIS-${idx + 1}`,
      direction: isIn ? 'in' : 'out',
      deltaText: `${sign} ${product.unit || ''}`.trim(),
      timestamp: h.occurredAt || h.timestamp || '-',
      note: h.note || (isIn ? 'Barang masuk' : 'Terjual'),
    };
  });

  const hasWarning = mappedBatches.find(
    (b) => b.status === 'Kadaluwarsa' || b.status === 'Mendekati'
  );

  return {
    itemData: {
      id: product.code || String(product.id),
      dbId: product.id,
      name: product.name || 'Barang',
      code: product.code || `BRG-${String(product.id).padStart(3, '0')}`,
      category: product.category || 'Beras & Tepung',
      unit: product.unit || 'pcs',
      stock: product.currentStock ?? product.stock ?? product.totalStock ?? 0,
      expiryDate: product.nearestExpiryDate || product.expiryDate || 'Tidak tertera',
      status: normalizedStatus,
    },
    detailState: {
      lastInDate:
        mappedBatches[mappedBatches.length - 1]?.entryDate ||
        mappedHistory.find((h) => h.direction === 'in')?.timestamp ||
        '-',
      warningNote: hasWarning
        ? `${hasWarning.label} berstatus ${hasWarning.status}. Prioritaskan pengeluaran sesuai FEFO.`
        : '',
      batches: mappedBatches,
      history: mappedHistory,
    },
  };
}
// Mengambil katalog barang & riwayat masuk untuk BarangMasukPage
export async function fetchBarangMasukData() {
  const [prodRes, movRes] = await Promise.all([
    api.getProducts(),
    api.getStockMovements(),
  ]);

  const rawProducts = prodRes.data || prodRes || [];
  const rawMovements = movRes.data || movRes || [];

  const catalog = Array.isArray(rawProducts)
    ? rawProducts.map((item) => ({
        id: item.code || String(item.id),
        dbId: item.id,
        name: item.name,
        code: item.code || `BRG-${String(item.id).padStart(3, '0')}`,
        category: item.category || 'Beras & Tepung',
        stock: item.currentStock ?? item.stock ?? item.totalStock ?? 0,
        unit: item.unit || 'bungkus',
        expiryDate: item.nearestExpiryDate || item.expiryDate || 'Tidak tertera',
        status: item.status === 'Kedaluwarsa' ? 'Kadaluwarsa' : item.status || 'Aman',
        batchCount: item.batchCount ?? 1,
      }))
    : [];

  const todayEntries = Array.isArray(rawMovements)
    ? rawMovements
        .filter((m) => m.movementType === 'Masuk')
        .slice(0, 10)
        .map((m) => {
          const timePart = formatWibTime(m.occurredAt);
          const notePart = m.note ? ` · ${m.note}` : '';
          return {
            id: `IN-${m.id}`,
            name: m.productName,
            subtitle: `+${Math.abs(m.quantityDelta || 0)} ${m.unit || ''}${notePart}`.trim(),
            time: timePart,
          };
        })
    : [];

  return { catalog, todayEntries };
}

// Mengambil katalog, urutan batch FEFO, & riwayat keluar untuk BarangKeluarPage
export async function fetchBarangKeluarData() {
  const [prodRes, batchRes, movRes] = await Promise.all([
    api.getProducts(),
    api.getExpiryBatches(),
    api.getStockMovements(),
  ]);

  const rawProducts = prodRes.data || prodRes || [];
  const rawBatches = batchRes.data || batchRes || [];
  const rawMovements = movRes.data || movRes || [];

  const catalog = Array.isArray(rawProducts)
    ? rawProducts.map((item) => ({
        id: item.code || String(item.id),
        dbId: item.id,
        name: item.name,
        code: item.code || `BRG-${String(item.id).padStart(3, '0')}`,
        category: item.category || 'Beras & Tepung',
        stock: item.currentStock ?? item.stock ?? item.totalStock ?? 0,
        unit: item.unit || 'bungkus',
        expiryDate: item.nearestExpiryDate || item.expiryDate || 'Tidak tertera',
        status: item.status === 'Kedaluwarsa' ? 'Kadaluwarsa' : item.status || 'Aman',
      }))
    : [];

  // Kelompokkan batch per produk untuk sidebar "Keluarkan lebih dulu" (FEFO)
  const batchesByProduct = {};
  if (Array.isArray(rawBatches)) {
    catalog.forEach((prod) => {
      const prodBatches = rawBatches.filter(
        (b) => Number(b.productId) === Number(prod.dbId) && (b.quantity ?? b.remainingQuantity ?? 0) > 0
      );
      if (prodBatches.length > 0) {
        const mapped = prodBatches.map((b, idx) => {
          const qty = b.quantity ?? b.remainingQuantity ?? 0;
          const label = b.batchCode || `Batch #${idx + 1}`;
          return {
            id: b.id || `B-${prod.dbId}-${idx}`,
            title: label,
            meta: `${qty} ${prod.unit} · exp. ${b.expiryDate || 'Tidak tertera'}`,
            quantity: qty,
            isPriority: idx === 0,
          };
        });
        batchesByProduct[prod.id] = {
          priorityLabel: mapped[0].title,
          batches: mapped,
        };
      }
    });
  }

  const todayTransactions = Array.isArray(rawMovements)
    ? rawMovements
        .filter((m) => m.movementType === 'Keluar')
        .slice(0, 10)
        .map((m) => {
          const timePart = formatWibTime(m.occurredAt);
          const reasonLabel = m.note || 'Terjual';
          const isExpired = reasonLabel.toLowerCase().includes('kadaluwarsa') || reasonLabel.toLowerCase().includes('kedaluwarsa');
          return {
            id: `OUT-${m.id}`,
            name: m.productName,
            meta: `${reasonLabel} · ${timePart}`,
            delta: `-${Math.abs(m.quantityDelta || 0)} ${m.unit || ''}`.trim(),
            tone: isExpired ? 'red' : 'violet',
          };
        })
    : [];

  return { catalog, batchesByProduct, todayTransactions };
}
export async function fetchKadaluwarsaData() {
  const res = await api.getExpiryBatches();
  const rawBatches = Array.isArray(res?.data)
    ? res.data
    : Array.isArray(res?.data?.batches)
      ? res.data.batches
      : Array.isArray(res)
        ? res
        : [];

  const today = new Date();
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const rows = rawBatches
    .filter((b) => (b.quantity ?? b.remainingQuantity ?? 0) > 0)
    .map((b, idx) => {
      const qty = b.quantity ?? b.remainingQuantity ?? 0;
      const rawStatus = b.status === 'Kedaluwarsa' ? 'Kadaluwarsa' : b.status;

      let status = rawStatus || 'Aman';
      let remainingText = '—';
      let remainingTone = 'none';
      let progressPercent = 0;

      if (!b.expiryDate || b.expiryDate === 'Tidak tertera') {
        status = 'Tanpa Tanggal';
      } else {
        const expDate = new Date(b.expiryDate);
        if (!Number.isNaN(expDate.getTime())) {
          const diffDays = Math.round((expDate - startToday) / (1000 * 60 * 60 * 24));
          if (diffDays < 0) {
            status = 'Kadaluwarsa';
            remainingText = `Lewat ${Math.abs(diffDays)} hari`;
            remainingTone = 'danger';
            progressPercent = 100;
          } else if (diffDays <= 30) {
            status = 'Mendekati';
            remainingText = `${diffDays} hari lagi`;
            remainingTone = 'warning';
            progressPercent = Math.min(95, Math.max(15, Math.round(((30 - diffDays) / 30) * 100)));
          } else {
            status = 'Aman';
            remainingText = `${diffDays} hari lagi`;
            remainingTone = 'success';
            progressPercent = 25;
          }
        }
      }

      return {
        id: `BCH-${b.id || idx + 1}`,
        dbId: b.id,
        productId: b.productCode || String(b.productId),
        dbProductId: b.productId,
        name: b.productName || b.name || 'Barang',
        category: b.category || 'Beras & Tepung',
        entryDate: b.entryDate || (b.createdAt ? b.createdAt.slice(0, 10) : '-'),
        quantity: qty,
        unit: b.unit || 'pcs',
        expiryDate: b.expiryDate || 'Tidak tertera',
        remainingText,
        remainingTone,
        progressPercent,
        status,
      };
    });

  const countAman = rows.filter((r) => r.status === 'Aman').length;
  const countMendekati = rows.filter((r) => r.status === 'Mendekati').length;
  const countKadaluwarsa = rows.filter((r) => r.status === 'Kadaluwarsa').length;
  const countTanpaTanggal = rows.filter((r) => r.status === 'Tanpa Tanggal').length;

  const summaryCards = [
    { id: 'Aman', label: 'Aman', count: countAman, tone: 'green', points: '2,22 14,17 26,19 38,10 50,12 62,4' },
    { id: 'Mendekati', label: 'Mendekati', count: countMendekati, tone: 'amber', points: '2,20 14,15 26,18 38,9 50,13 62,5' },
    { id: 'Kadaluwarsa', label: 'Kadaluwarsa', count: countKadaluwarsa, tone: 'red', points: '2,5 14,11 26,8 38,16 50,12 62,21' },
    { id: 'Tanpa Tanggal', label: 'Tanpa Tanggal', count: countTanpaTanggal, tone: 'blue', points: '2,21 14,18 26,14 38,15 50,8 62,4' },
  ];

  const filterChips = [
    { id: 'Semua', label: 'Semua', count: rows.length },
    { id: 'Kadaluwarsa', label: 'Kadaluwarsa', count: countKadaluwarsa },
    { id: 'Mendekati', label: 'Mendekati', count: countMendekati },
    { id: 'Aman', label: 'Aman', count: countAman },
    { id: 'Tanpa Tanggal', label: 'Tanpa Tanggal', count: countTanpaTanggal },
  ];

  return { rows, summaryCards, filterChips };
}
export async function fetchRiwayatStokData() {
  const res = await api.getStockMovements();
  const rawMovements = Array.isArray(res?.data)
    ? res.data
    : Array.isArray(res?.data?.movements)
      ? res.data.movements
      : Array.isArray(res)
        ? res
        : [];

  const groupsMap = new Map();

  rawMovements.forEach((m, idx) => {
    const rawDateTime = m.occurredAt || m.createdAt || '';
    const dateKey = formatWibDateKey(rawDateTime);
    const timePart = formatWibTime(rawDateTime);

    let dateHeading = dateKey;
    if (dateKey !== 'Tanpa Tanggal') {
      const parsedDate = new Date(`${dateKey}T00:00:00`);
      if (!Number.isNaN(parsedDate.getTime())) {
        dateHeading = parsedDate.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      }
    }

    if (!groupsMap.has(dateKey)) {
      groupsMap.set(dateKey, {
        id: `GRP-${dateKey}`,
        dateHeading,
        items: [],
      });
    }

    const isIn = m.movementType === 'Masuk';
    const delta = m.quantityDelta ?? m.quantity ?? 0;
    const absQty = Math.abs(delta);
    const noteText = m.note || (isIn ? 'Barang masuk' : 'Terjual');
    const isExpiredNote =
      noteText.toLowerCase().includes('kadaluwarsa') ||
      noteText.toLowerCase().includes('kedaluwarsa');

    groupsMap.get(dateKey).items.push({
      id: `TRX-${m.id || idx + 1}`,
      time: timePart,
      name: m.productName || 'Barang',
      code: m.productCode || `BRG-${String(m.productId || 0).padStart(3, '0')}`,
      type: isIn ? 'Masuk' : 'Keluar',
      quantityText: `${isIn ? '+' : '-'}${absQty} ${m.unit || ''}`.trim(),
      quantityTone: isIn ? 'blue' : isExpiredNote ? 'danger' : 'violet',
      endingStock: `${m.endingStock ?? 0} ${m.unit || ''}`.trim(),
      note: noteText,
      noteTone: isExpiredNote ? 'danger' : 'muted',
    });
  });

  const groups = Array.from(groupsMap.values());
  const totalMasuk = rawMovements.filter((m) => m.movementType === 'Masuk').length;
  const totalKeluar = rawMovements.filter((m) => m.movementType === 'Keluar').length;

  const periodeOptions = [
    {
      id: 'semua-periode',
      label: 'Semua Periode',
      total: rawMovements.length,
      masuk: totalMasuk,
      keluar: totalKeluar,
    },
  ];

  return { groups, periodeOptions };
}
export async function fetchLaporanData(period = 'Minggu ini') {
  // 1. Konversi tab periode menjadi query startDate & endDate untuk backend
  const now = new Date();
  const endDate = now.toISOString().split('T')[0];
  const start = new Date(now);

  if (period === 'Minggu ini') {
    start.setDate(now.getDate() - 7);
  } else if (period === 'Bulan ini') {
    start.setDate(now.getDate() - 30);
  } else if (period === '3 bulan') {
    start.setDate(now.getDate() - 90);
  }
  const startDate = start.toISOString().split('T')[0];

  const res = await api.getReportSummary(`?startDate=${startDate}&endDate=${endDate}`);
  const rawPeriod = res?.data || res || {};

  const rawTopItems = Array.isArray(rawPeriod.topFiveProducts)
    ? rawPeriod.topFiveProducts
    : Array.isArray(rawPeriod.topItems)
      ? rawPeriod.topItems
      : [];

  const maxSold = rawTopItems.reduce(
    (max, item) => Math.max(max, Number(item.totalOut ?? item.totalSold ?? item.quantity ?? 0)),
    1
  );

  const mappedTopItems = rawTopItems.map((item, idx) => {
    const qty = Number(item.totalOut ?? item.totalSold ?? item.quantity ?? 0);
    return {
      rank: item.rank || idx + 1,
      name: item.name || item.productName || 'Barang',
      amountText: `${qty} ${item.unit || 'unit'}`.trim(),
      barPercent: Math.max(10, Math.round((qty / maxSold) * 100)),
    };
  });


  const soldCount = Number(
    rawPeriod.totalItemsSold ??
      rawPeriod.soldCount ??
      rawPeriod.totalSold ??
      0
  );

  const topProductName =
    typeof rawPeriod.topProduct === 'object' && rawPeriod.topProduct !== null
      ? rawPeriod.topProduct.name
      : rawPeriod.topProduct || (mappedTopItems[0] ? mappedTopItems[0].name : '-');

  const subtitleMap = {
    'Minggu ini': '5 barang paling banyak keluar minggu ini',
    'Bulan ini': '5 barang paling banyak keluar bulan ini',
    '3 bulan': '5 barang paling banyak keluar dalam 3 bulan',
  };

  return {
    topSubtitle: subtitleMap[period] || `Barang paling banyak keluar (${period})`,
    soldCount,
    topProduct: topProductName,
    profitRateLabel: rawPeriod.profitRateLabel || '7,5%',
    modalShare: Number(rawPeriod.modalShare ?? 60),
    familyShare: Number(rawPeriod.familyShare ?? 40),
    topItems: mappedTopItems,
  };
}
const USERNAME_STORAGE_KEY = 'sembakotrack_username';

function buildDefaultUsername(ownerName) {
  const cleaned = String(ownerName || '')
    .toLowerCase()
    .replace(/^(bapak|pak|ibu|bu)\s+/i, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '.');
  return cleaned ? `${cleaned}.sembako` : defaultStoreSettings.username;
}

export async function fetchSettingsData() {
  const res = await api.getSettings();
  const data = res?.data || res || {};
  const rawSettings = data.settings || data;
  const rawUser = data.user || {};

  const storeName =
    rawSettings.storeName ??
    rawSettings.store_name ??
    defaultStoreSettings.storeName;

  const ownerName =
    rawSettings.ownerName ??
    rawSettings.owner_name ??
    defaultStoreSettings.ownerName;

  let savedLocalUsername = '';
  try {
    savedLocalUsername = localStorage.getItem(USERNAME_STORAGE_KEY) || '';
  } catch {
    savedLocalUsername = '';
  }

  // Prioritas: field dari API -> simpanan lokal -> turunan otomatis dari nama pemilik di database
  const resolvedUsername =
    rawSettings.username ??
    rawSettings.user_name ??
    rawUser.username ??
    (savedLocalUsername || buildDefaultUsername(ownerName));

  const mergedSettings = {
    ...defaultStoreSettings,
    storeName,
    ownerName,
    address: rawSettings.address ?? defaultStoreSettings.address,
    nearExpiryDays: Number(
      rawSettings.nearExpiryDays ??
        rawSettings.near_expiry_days ??
        defaultStoreSettings.nearExpiryDays
    ),
    showDashboardWarning:
      rawSettings.showDashboardWarning !== undefined
        ? Boolean(rawSettings.showDashboardWarning)
        : defaultStoreSettings.showDashboardWarning,
    markNoExpiryItems:
      rawSettings.markNoExpiryItems !== undefined
        ? Boolean(rawSettings.markNoExpiryItems)
        : defaultStoreSettings.markNoExpiryItems,
    pickNearestBatchFirst:
      rawSettings.pickNearestBatchFirst !== undefined
        ? Boolean(rawSettings.pickNearestBatchFirst)
        : defaultStoreSettings.pickNearestBatchFirst,
    notifyInApp:
      rawSettings.notifyInApp !== undefined
        ? Boolean(rawSettings.notifyInApp)
        : defaultStoreSettings.notifyInApp,
    username: resolvedUsername,
  };

  const words = (ownerName || 'BA').trim().split(/\s+/);
  const initials = words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return {
    settings: mergedSettings,
    profile: {
      ...storeProfile,
      storeName,
      ownerName,
      initials: initials || storeProfile.initials,
    },
  };
}

export async function saveSettingsData(payload) {
  const res = await api.updateSettings(payload);
  try {
    if (payload?.username) {
      localStorage.setItem(USERNAME_STORAGE_KEY, payload.username.trim());
    }
  } catch {
    // abaikan jika storage penuh
  }
  window.dispatchEvent(new Event('store-profile-updated'));
  return res?.data || res;
}
const STORE_LOGO_STORAGE_KEY = 'sembakotrack_store_logo';

export function getSavedStoreLogo() {
  try {
    return localStorage.getItem(STORE_LOGO_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveStoreLogo(dataUrl) {
  try {
    if (dataUrl) {
      localStorage.setItem(STORE_LOGO_STORAGE_KEY, dataUrl);
    } else {
      localStorage.removeItem(STORE_LOGO_STORAGE_KEY);
    }
    window.dispatchEvent(new Event('store-logo-updated'));
  } catch {
    console.warn('Gagal menyimpan logo ke localStorage (ukuran terlalu besar).');
  }
}
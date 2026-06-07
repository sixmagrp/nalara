import { 
  Lightbulb, 
  Calculator, 
  Brain, 
  PenTool, 
  BookOpen, 
  Languages, 
  Activity,
  Sigma 
} from 'lucide-react';

export interface Lesson {
  id: number;
  title: string;
  videoId: string;
  duration: string;
  description: string;
  /**
   * Penjelasan materi panjang. Mendukung:
   * - LaTeX inline: $rumus$
   * - LaTeX display/block: $$rumus$$
   * - Gambar: [IMG:https://url-gambar.com/img.png]
   *           atau dengan alt: [IMG:https://url.com/img.png|Keterangan gambar]
   * - Paragraf: pisahkan dengan baris kosong (\n\n)
   * - Baris baru: \n
   */
  content?: string;
}

export interface ModuleData {
  id: string;
  title: string;
  description: string;
  icon: any;
  totalLessons: number;
  domainKey: string;
  status?: "featured" | "core";
  lessons: Lesson[];
}

export const MODULES: ModuleData[] = [
  {
    id: "01",
    title: "Kemampuan Penalaran Umum",
    description: "Kemampuan memecahkan masalah kompleks, logika silogisme, dan analisis data kritis.",
    icon: Lightbulb,
    totalLessons: 5,
    domainKey: "Penalaran Umum",
    status: "core",
    lessons: [
      { id: 1, title: 'Menyimpulkan Pernyataan Logis', videoId: 'vDqOoI-4Z6M', duration: '12:15', description: 'Metode penarikan kesimpulan dari berbagai premis.' },
      {
        id: 2,
        title: 'Analisis Diagram dan Tabel',
        videoId: 'L0_K_xXDM_E',
        duration: '14:30',
        description: 'Membaca data secara analitis untuk memecahkan masalah.',
        content: `Diagram dan tabel adalah alat utama untuk membaca data secara analitis. Sebelum menjawab soal, perhatikan selalu: judul, satuan sumbu, dan legenda.

**Menghitung Selisih dan Rata-rata**

Misalkan dua nilai data: $x_1$ dan $x_2$. Selisihnya ditulis:

$$\\Delta x = x_2 - x_1$$

Rata-rata ($\\bar{x}$) dari $n$ data dihitung dengan:

$$\\bar{x} = \\frac{\\sum_{i=1}^{n} x_i}{n}$$

**Contoh Soal**

Sebuah tabel menunjukkan penjualan: bulan Januari $= 120$ unit, Februari $= 95$ unit, Maret $= 140$ unit. Rata-rata penjualan per bulan adalah:

$$\\bar{x} = \\frac{120 + 95 + 140}{3} = \\frac{355}{3} \\approx 118{,}3 \\text{ unit}$$

**Langkah Praktis Mengerjakan Soal Diagram**

1. Baca judul dan satuan sumbu terlebih dahulu.
2. Identifikasi nilai tertinggi dan terendah.
3. Hitung selisih ($\\Delta x$) atau rata-rata ($\\bar{x}$) sesuai pertanyaan.
4. Waspadai skala yang tidak dimulai dari nol — bisa menyesatkan visual.`,
      },
      { id: 3, title: 'Logika Kuantitatif', videoId: 'm6_A8C6_A8C', duration: '15:10', description: 'Menerapkan logika pada pola angka sederhana.' },
      { id: 4, title: 'Kesesuaian Pernyataan', videoId: 'fL_K_xXDM_E', duration: '18:20', description: 'Menentukan pernyataan yang sejalan dengan paragraf deduktif.' },
      { id: 5, title: 'Silogisme Lanjutan', videoId: 'N9v_A8C6_A8C', duration: '13:40', description: 'Strategi menjawab soal-soal silogisme tiga premis.' },
    ]
  },
  {
    id: "02",
    title: "Pengetahuan Kuantitatif",
    description: "Operasi hitung matematika dasar, aljabar, statistika, dan pola bilangan UTBK.",
    icon: Calculator,
    totalLessons: 6,
    domainKey: "Pengetahuan Kuantitatif",
    status: "featured",
    lessons: [
      { id: 1, title: 'Manipulasi Aljabar', videoId: '1m9p9z9z9z9', duration: '15:45', description: 'Penyederhanaan ekspresi aljabar dan polinomial cepat.' },
      { id: 2, title: 'Peluang dan Kombinatorika', videoId: 'A8C6_A8C6_A8', duration: '17:20', description: 'Aturan pencacahan, permutasi, dan probabilitas UTBK.' },
      { id: 3, title: 'Persamaan & Pertidaksamaan Rasional', videoId: 'B9C7_B9C7_B9', duration: '18:10', description: 'Menyelesaikan fungsi rasional kompleks.' },
      { id: 4, title: 'Fungsi Invers & Komposisi', videoId: 'C0D8_C0D8_C0', duration: '14:30', description: 'Strategi pemetaan fungsi maju mundur ganda.' },
      { id: 5, title: 'Barisan dan Deret Aritmatika Geometri', videoId: 'D1E9_D1E9_D1', duration: '16:40', description: 'Shortcut memahami deret tak terhingga dan sisipan.' },
      { id: 6, title: 'Geometri Ruang Rata', videoId: 'E2F0_E2F0_E2', duration: '13:50', description: 'Luas, keliling, dan proporsi bentuk geometri Cartesian.' },
    ]
  },
  {
    id: "03",
    title: "Pengetahuan & Pemahaman Umum",
    description: "Kecakapan memahami, menyintesis, dan menyimpulkan teks bacaan mendalam.",
    icon: Brain,
    totalLessons: 4,
    domainKey: "Pemahaman Umum",
    status: "core",
    lessons: [
      { id: 1, title: 'Gagasan Utama Paragraf', videoId: 'NB7WuqWzDhw', duration: '08:45', description: 'Cara tercepat mencari ide pokok pikiran.' },
      { id: 2, title: 'Makna Kata dalam Konteks', videoId: 'WUvTqyG_G_G', duration: '11:20', description: 'Sinonim dan taksonomi arti dari Kamus Besar Bahasa Indonesia.' },
      { id: 3, title: 'Fakta vs Opini Terselubung', videoId: 'XWwUrH_H_H_H', duration: '12:10', description: 'Memisahkan sentimen dari fakta empiris teks.' },
      { id: 4, title: 'Tujuan Penulis dan Sasaran Teks', videoId: 'YVxVsI_I_I_I', duration: '14:30', description: 'Analisis motivasi intrinsik penulis berdasarkan narasi.' },
    ]
  },
  {
    id: "04",
    title: "Memahami Bacaan & Menulis",
    description: "Tata bahasa baku Bahasa Indonesia, struktur kalimat efektif, dan PUEBI.",
    icon: PenTool,
    totalLessons: 5,
    domainKey: "PBM",
    lessons: [
      { id: 1, title: 'Kalimat Efektif dan Padu', videoId: 'BYyYvL_L_L_L', duration: '12:45', description: 'Membuang pleonasme dan memastikan paralelisme struktur.' },
      { id: 2, title: 'Ejaan dan Tanda Baca (PUEBI)', videoId: 'CZzZwM_M_M_M', duration: '15:20', description: 'Aturan penempatan koma, titik dua, dan tanda pisah yang menjebak.' },
      { id: 3, title: 'Imbuhan dan Kata Bentukan', videoId: 'DAaAxN_N_N_N', duration: '18:10', description: 'Awalan me- dan prefiks asing.' },
      { id: 4, title: 'Konjungsi Intrakalimat & Antarkalimat', videoId: 'EBbByO_O_O_O', duration: '14:30', description: 'Mengkoneksikan paragraf secara logis.' },
      { id: 5, title: 'Judul dan Rangkuman Teks', videoId: 'FCcCyP_P_P_P', duration: '16:40', description: 'Menulis simpulan dan tajuk yang akurat.' },
    ]
  },
  {
    id: "05",
    title: "Literasi dlm Bahasa Indonesia",
    description: "Kompetensi membaca mendalam teks saintifik, sejarah, dan sosial budaya.",
    icon: BookOpen,
    totalLessons: 4,
    domainKey: "Lit. Bahasa Indonesia",
    lessons: [
      { id: 1, title: 'Teks Saintifik Berbasis Data', videoId: 'HEeEaR_R_R_R', duration: '10:45', description: 'Mengerti narasi jurnal penelitian dasar.' },
      { id: 2, title: 'Sastra dan Majas Kontemporer', videoId: 'IFfFbS_S_S_S', duration: '12:20', description: 'Analitis puisi, novel, dan cerpen terstruktur.' },
      { id: 3, title: 'Analisis Teks Historis', videoId: 'JGgGcT_T_T_T', duration: '15:10', description: 'Interpretasi fenomena kausalitas sosial masa lalu.' },
      { id: 4, title: 'Menyanggah Argumen Teks Pokok', videoId: 'KHhHdU_U_U_U', duration: '14:30', description: 'Mencari klaim yang memperlemah sebuah tesis.' },
    ]
  },
  {
    id: "06",
    title: "Literasi dlm Bahasa Inggris",
    description: "English scientific literature, context clues, and critical reasoning.",
    icon: Languages,
    totalLessons: 4,
    domainKey: "Lit. Bahasa Inggris",
    lessons: [
      { id: 1, title: 'Main Idea and Primary Purpose', videoId: 'NKkKgX_X_X_X', duration: '13:45', description: 'Finding the fundamental thesis of TOEFL-equivalent English texts.' },
      { id: 2, title: 'Inference based on Context', videoId: 'OLlLhY_Y_Y_Y', duration: '15:20', description: 'Reading between the lines in advanced scientific journals.' },
      { id: 3, title: 'Vocabularies in Context', videoId: 'PMmMiZ_Z_Z_Z', duration: '12:10', description: 'Deciphering complex academic jargon from textual clues.' },
      { id: 4, title: 'Author\'s Tone and Attitude', videoId: 'QNnNjA_A_A_A', duration: '14:30', description: 'Is it pessimistic, objective, or empathetic?.' },
    ]
  },
  {
    id: "07",
    title: "Penalaran Matematika",
    description: "Matematika aplikatif. Menyelesaikan kasus dunia nyata berbekal matematika UTBK.",
    icon: Activity,
    totalLessons: 5,
    domainKey: "Penalaran Matematika",
    status: "featured",
    lessons: [
      { id: 1, title: 'Pemodelan Fungsi Real', videoId: 'AA1', duration: '18:45', description: 'Menyusun persamaan dari masalah perbankan, fisika, atau ekonomi.' },
      { id: 2, title: 'Tarif, Pajak, dan Skema Bertingkat', videoId: 'AA2', duration: '15:20', description: 'Perhitungan dinamis tarif jalan tol, pajak, dan utilitas rumah tangga.' },
      { id: 3, title: 'Kalkulasi Diskon dan Bunga Majemuk', videoId: 'AA3', duration: '17:10', description: 'Perancangan finansial dari konteks perniagaan nyata.' },
      { id: 4, title: 'Statistik Deskriptif Kontekstual', videoId: 'AA4', duration: '20:30', description: 'Mengambil keputusan investasi berdasarkan rata-rata dan simpangan baku.' },
      { id: 5, title: 'Geometri Navigasi Peta', videoId: 'AA5', duration: '16:40', description: 'Pemanfaatan skala garis dan Pythagoras dalam rute pesawat.' },
    ]
  },
  {
    id: "08",
    title: "Matematika SMA",
    description: "Pendalaman materi komprehensif Matematika kelas 10, 11, dan 12 kurikulum Merdeka.",
    icon: Sigma,
    totalLessons: 6,
    domainKey: "Matematika SMA",
    status: "core",
    lessons: [
      {
        id: 1,
        title: 'Limit dan Fungsi Turunan Calculus',
        videoId: 'BB1',
        duration: '22:45',
        description: 'Dasar-dasar theorema perhitungan laju perubahan.',
        content: `Turunan (derivatif) mengukur laju perubahan suatu fungsi terhadap variabelnya. Secara formal, turunan fungsi $f(x)$ didefinisikan sebagai:

$$f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$

**Aturan Dasar Turunan**

Beberapa aturan yang wajib dikuasai:

Turunan pangkat: jika $f(x) = x^n$, maka $f'(x) = nx^{n-1}$

Turunan hasil kali (product rule):
$$[u \\cdot v]' = u'v + uv'$$

Turunan hasil bagi (quotient rule):
$$\\left[\\frac{u}{v}\\right]' = \\frac{u'v - uv'}{v^2}$$

Turunan berantai (chain rule): jika $y = f(g(x))$, maka:
$$\\frac{dy}{dx} = f'(g(x)) \\cdot g'(x)$$

**Contoh**

Tentukan turunan dari $f(x) = 3x^4 - 2x^2 + 5x - 7$.

Menggunakan aturan pangkat pada setiap suku:
$$f'(x) = 12x^3 - 4x + 5$$

Nilai turunan di titik $x = 1$:
$$f'(1) = 12(1)^3 - 4(1) + 5 = 12 - 4 + 5 = 13$$`,
      },
      { id: 2, title: 'Matriks: Determinan & Invers', videoId: 'BB2', duration: '16:20', description: 'Sistem komputasi persamaaan linier metode matriks relasional.' },
      { id: 3, title: 'Kaidah Pencacahan & Limit Tak Terhingga', videoId: 'BB3', duration: '19:10', description: 'Penebakan nilai masa depan fungsi rasional besar.' },
      { id: 4, title: 'Trigonometri Lanjutan dan Identitas', videoId: 'BB4', duration: '24:30', description: 'Bukti teorema trigonometri kosinus, selisih dan jumlah sudut ganda.' },
      { id: 5, title: 'Integral Tentu dan Luas Volume Kurva', videoId: 'BB5', duration: '21:40', description: 'Mengaplikasikan antiturunan pada pengukuran bentuk solid.' },
      { id: 6, title: 'Vektor Posisi Tiga Dimensi', videoId: 'BB6', duration: '14:50', description: 'Cross product, dot product, dan proyeksi orthogonal di XYZ.' },
    ]
  }
];

export const DOMAIN_KEYS: string[] = MODULES.map((m) => m.domainKey);

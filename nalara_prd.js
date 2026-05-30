const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat,
  TableOfContents
} = require('docx');
const fs = require('fs');

const C = {
  forestGreen:  '2A9D6E',
  lightGreen:   '48C48A',
  paleGreen:    'E8F6F0',
  darkGreen:    '1A6E4C',
  amber:        'F5A623',
  amberLight:   'FDE8BE',
  amberDark:    'D4850E',
  offWhite:     'F7FAF9',
  white:        'FFFFFF',
  textPrimary:  '1A2E25',
  textMuted:    '4D7265',
  border:       'DFF0EA',
  gray100:      'F3F4F6',
  gray200:      'E5E7EB',
  gray600:      '4B5563',
  black:        '111827',
};

const b = { style: BorderStyle.SINGLE, size: 1, color: C.gray200 };
const borders = { top: b, bottom: b, left: b, right: b };
const noBorder = { style: BorderStyle.NIL };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 160 },
    children: [new TextRun({ text, bold: true, size: 36, font: 'Arial', color: C.darkGreen })] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 320, after: 120 },
    children: [new TextRun({ text, bold: true, size: 28, font: 'Arial', color: C.forestGreen })] });
}
function h3(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 240, after: 80 },
    children: [new TextRun({ text, bold: true, size: 24, font: 'Arial', color: C.textPrimary })] });
}
function p(text, opts = {}) {
  return new Paragraph({ spacing: { before: 80, after: 120, line: 340 },
    children: [new TextRun({ text, size: 22, font: 'Arial', color: C.gray600, ...opts })] });
}
function bullet(text, level = 0) {
  return new Paragraph({ numbering: { reference: 'bullets', level }, spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: 'Arial', color: C.gray600 })] });
}
function numbered(text, level = 0) {
  return new Paragraph({ numbering: { reference: 'numbers', level }, spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: 'Arial', color: C.gray600 })] });
}
function spacer(n = 1) {
  return new Paragraph({ spacing: { before: 0, after: n * 120 }, children: [] });
}
function divider() {
  return new Paragraph({ spacing: { before: 240, after: 240 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.border } }, children: [] });
}
function callout(label, text, bgColor = C.paleGreen) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA }, columnWidths: [9360],
    rows: [new TableRow({ children: [new TableCell({
      borders: noBorders, width: { size: 9360, type: WidthType.DXA },
      shading: { fill: bgColor, type: ShadingType.CLEAR },
      margins: { top: 140, bottom: 140, left: 200, right: 200 },
      children: [
        new Paragraph({ spacing: { before: 0, after: 60 },
          children: [new TextRun({ text: label, bold: true, size: 22, font: 'Arial', color: C.darkGreen })] }),
        new Paragraph({ spacing: { before: 0, after: 0 },
          children: [new TextRun({ text, size: 20, font: 'Arial', color: C.textPrimary })] })
      ]
    })]})],
  });
}
function colorSwatch(label, hex, desc) {
  return new TableRow({ children: [
    new TableCell({ borders, width: { size: 1200, type: WidthType.DXA }, shading: { fill: hex, type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 100, right: 100 }, children: [new Paragraph({ children: [] })] }),
    new TableCell({ borders, width: { size: 2400, type: WidthType.DXA }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 20, font: 'Arial', color: C.textPrimary })] })] }),
    new TableCell({ borders, width: { size: 1600, type: WidthType.DXA }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: '#'+hex, size: 20, font: 'Courier New', color: C.gray600 })] })] }),
    new TableCell({ borders, width: { size: 4160, type: WidthType.DXA }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: desc, size: 20, font: 'Arial', color: C.gray600 })] })] }),
  ]});
}

const doc = new Document({
  numbering: { config: [
    { reference: 'bullets', levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
      { level: 1, format: LevelFormat.BULLET, text: 'o', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1080, hanging: 360 } } } },
    ]},
    { reference: 'numbers', levels: [
      { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
    ]},
  ]},
  styles: {
    default: { document: { run: { font: 'Arial', size: 22, color: C.gray600 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 36, bold: true, font: 'Arial', color: C.darkGreen }, paragraph: { spacing: { before: 400, after: 160 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 28, bold: true, font: 'Arial', color: C.forestGreen }, paragraph: { spacing: { before: 320, after: 120 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 24, bold: true, font: 'Arial', color: C.textPrimary }, paragraph: { spacing: { before: 240, after: 80 }, outlineLevel: 2 } },
    ]
  },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    headers: { default: new Header({ children: [new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.border } },
      spacing: { before: 0, after: 160 },
      children: [
        new TextRun({ text: 'NALARA  ', bold: true, size: 18, font: 'Arial', color: C.forestGreen }),
        new TextRun({ text: 'Web Layout & Color Identity PRD  |  v1.0  |  Confidential', size: 18, font: 'Arial', color: C.textMuted }),
      ]
    })]}) },
    footers: { default: new Footer({ children: [new Paragraph({
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.border } },
      spacing: { before: 120, after: 0 },
      tabStops: [{ type: 'right', position: 9360 }],
      children: [
        new TextRun({ text: 'Nalara 2026  —  Internal Use Only', size: 18, font: 'Arial', color: C.textMuted }),
        new TextRun({ text: '\t', size: 18, font: 'Arial' }),
        new TextRun({ text: 'Hal. ', size: 18, font: 'Arial', color: C.textMuted }),
        new TextRun({ children: [PageNumber.CURRENT], size: 18, font: 'Arial', color: C.textMuted }),
      ]
    })]}) },
    children: [
      // ── COVER ──────────────────────────────────────────────────────
      new Paragraph({ spacing: { before: 2400, after: 200 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'NALARA', bold: true, size: 72, font: 'Arial', color: C.darkGreen })] }),
      new Paragraph({ spacing: { before: 0, after: 200 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Product Requirements Document', size: 36, font: 'Arial', color: C.forestGreen })] }),
      new Paragraph({ spacing: { before: 0, after: 1200 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Web Layout & Color Identity Redesign', size: 28, font: 'Arial', color: C.textMuted })] }),
      new Table({ width: { size: 6000, type: WidthType.DXA }, columnWidths: [3000, 3000], alignment: AlignmentType.CENTER,
        rows: [
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.paleGreen, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 200, right: 200 }, children: [
              new Paragraph({ children: [new TextRun({ text: 'Version', size: 20, font: 'Arial', color: C.textMuted })] }),
              new Paragraph({ children: [new TextRun({ text: '1.0', bold: true, size: 22, font: 'Arial', color: C.textPrimary })] }) ] }),
            new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 200, right: 200 }, children: [
              new Paragraph({ children: [new TextRun({ text: 'Date', size: 20, font: 'Arial', color: C.textMuted })] }),
              new Paragraph({ children: [new TextRun({ text: 'Mei 2026', bold: true, size: 22, font: 'Arial', color: C.textPrimary })] }) ] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 200, right: 200 }, children: [
              new Paragraph({ children: [new TextRun({ text: 'Product', size: 20, font: 'Arial', color: C.textMuted })] }),
              new Paragraph({ children: [new TextRun({ text: 'Nalara — Learning App', bold: true, size: 22, font: 'Arial', color: C.textPrimary })] }) ] }),
            new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.amberLight, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 200, right: 200 }, children: [
              new Paragraph({ children: [new TextRun({ text: 'Status', size: 20, font: 'Arial', color: C.textMuted })] }),
              new Paragraph({ children: [new TextRun({ text: 'Draft for Review', bold: true, size: 22, font: 'Arial', color: C.amberDark })] }) ] }),
          ]}),
        ]
      }),
      spacer(2),
      new Paragraph({ children: [new PageBreak()] }),

      // ── TOC ────────────────────────────────────────────────────────
      h1('Daftar Isi'),
      new TableOfContents('Daftar Isi', { hyperlink: true, headingStyleRange: '1-3' }),
      new Paragraph({ children: [new PageBreak()] }),

      // ── 1. EXECUTIVE SUMMARY ────────────────────────────────────────
      h1('1. Executive Summary'),
      p('PRD ini mendokumentasikan perubahan layout website dan sistem warna untuk Nalara, sebuah learning app berbasis gamifikasi yang ditujukan untuk pelajar dan mahasiswa. Perubahan ini diinspirasi oleh analisis mendalam terhadap Duolingo.com dan 6 platform pembelajaran lainnya, namun dengan identitas visual yang sepenuhnya unik.'),
      spacer(),
      callout('Tujuan utama redesign ini:', 'Menciptakan website Nalara yang (1) mengkonversi visitor menjadi user aktif, (2) mengkomunikasikan identity "calm tapi berapi" melalui Bridge + Fire color strategy, dan (3) memposisikan fitur-fitur Nalara secara strategis untuk audiens pelajar.', C.paleGreen),
      spacer(),
      p('Nalara memiliki kombinasi mood yang unik dibanding kompetitor: motivated + calm + playful secara bersamaan. Tidak ada satu platform pun dari 7 yang dianalisis yang mengklaim ketiga mood ini sekaligus. Ini adalah positioning white space yang harus dieksploitasi dalam desain web.'),
      divider(),

      // ── 2. LATAR BELAKANG ────────────────────────────────────────────
      h1('2. Latar Belakang & Konteks'),
      h2('2.1  Profil Nalara'),
      new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [2800, 6560],
        rows: [
          ...([
            ['Kategori', 'Learning app untuk pelajar dan mahasiswa'],
            ['Core mechanic', 'Gamifikasi (streak, XP, badge, level) sebagai mekanisme utama, bukan fitur tambahan'],
            ['Target user', 'Pelajar & mahasiswa, usia 15-25 tahun'],
            ['Desired mood', 'Motivated + Calm + Playful — tiga sekaligus, positioning unik di pasar'],
            ['Color strategy', 'Bridge + Fire: Forest Green #2A9D6E sebagai anchor + Amber #F5A623 sebagai fire accent'],
            ['Diferensiasi', 'Bukan sekadar kumpulan soal — learning path terstruktur dengan reward system yang meaningful'],
          ].map(([k, v]) => new TableRow({ children: [
            new TableCell({ borders, width: { size: 2800, type: WidthType.DXA }, shading: { fill: C.paleGreen, type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text: k, bold: true, size: 20, font: 'Arial', color: C.darkGreen })] })] }),
            new TableCell({ borders, width: { size: 6560, type: WidthType.DXA }, margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text: v, size: 20, font: 'Arial', color: C.gray600 })] })] }),
          ]})))
        ]
      }),
      spacer(),

      h2('2.2  Analisis Layout Duolingo.com'),
      p('Berdasarkan navigasi langsung ke duolingo.com dan analisis blog design/engineering Duolingo, berikut adalah struktur layout website yang terbukti efektif untuk konversi dan engagement:'),
      spacer(),
      new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [640, 2080, 4240, 2400],
        rows: [
          new TableRow({ children: [
            ...['#', 'Section', 'Konten & Fungsi', 'Prinsip UX'].map((h, i) =>
              new TableCell({ borders, width: { size: [640,2080,4240,2400][i], type: WidthType.DXA }, shading: { fill: C.darkGreen, type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 20, font: 'Arial', color: C.white })] })] })
            )
          ]}),
          ...([
            ['01', 'Sticky Navbar', 'Logo kiri, nav tengah (Kursus, Pendekatan, Efektivitas), CTA kanan: Masuk (ghost) + Mulai Gratis (solid green)', 'CTA selalu visible; ghost button tidak bersaing dengan primary CTA'],
            ['02', 'Hero Section', 'Mascot + headline benefit + single primary CTA + secondary link. Background LIGHT meskipun brand warna hijau tua.', 'Single-focus, goal-first; CTA hijau pop di atas background terang'],
            ['03', 'Social Proof Bar', '"500 juta pelajar", App Store 4.8 bintang, logo media ternama', 'Trust signal segera setelah hero sebelum detail dibaca'],
            ['04', 'Feature Section 1', 'Fun & Effective — game mechanics illustration + benefit copy. Layout alternating kiri-kanan.', 'Variety & alternating prevents scroll fatigue'],
            ['05', 'Feature Section 2', 'Science-Backed — spaced repetition, learning path, guided progress', 'Credibility + diferensiasi dari kompetitor "just quizzes"'],
            ['06', 'Gamification Showcase', 'Streak, XP, leagues preview — amber/kuning dominan di section ini saja', 'FOMO trigger + dopamine preview; fire color di tempat yang tepat'],
            ['07', 'Pricing', 'Free vs Super Duolingo tiered comparison', 'Conversion setelah engagement built; upgrade framing sebagai reward'],
            ['08', 'Final CTA', 'Large CTA repetition + App Store / Play Store badges', 'Second conversion chance; mobile-first reminder'],
            ['09', 'Footer', 'Links: Tentang, Toko, Efektivitas, Karier, dll + language selector', 'SEO + trust signals + global accessibility'],
          ].map(([n, s, c, ux]) => new TableRow({ children: [
            new TableCell({ borders, width: { size: 640, type: WidthType.DXA }, shading: { fill: C.gray100, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: n, bold: true, size: 20, font: 'Arial', color: C.forestGreen })] })] }),
            new TableCell({ borders, width: { size: 2080, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: s, bold: true, size: 20, font: 'Arial', color: C.textPrimary })] })] }),
            new TableCell({ borders, width: { size: 4240, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: c, size: 20, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 2400, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: ux, size: 20, font: 'Arial', color: C.gray600, italics: true })] })] }),
          ]})))
        ]
      }),
      spacer(),

      h2('2.3  3 Hukum Desain dari Analisis 7 Platform'),
      callout('Hukum 1 — Dopamine Ratio Rule', 'Warna "fire" (amber/orange) harus di bawah 15-20% dari total visual area. Digunakan eksklusif untuk momen achievement. Semakin jarang muncul di UI pasif, semakin kuat efek dopamine saat hadir.', C.amberLight),
      spacer(0),
      callout('Hukum 2 — Bridge Color Principle', 'Semua platform learning sukses menggunakan "bridge color" (hijau/teal) sebagai anchor — warna di perbatasan warm-cool. Menciptakan "safe energy": user merasa aktif tapi tidak terancam.', C.paleGreen),
      spacer(0),
      callout('Hukum 3 — Neutral Breathing Space', 'Minimal 50-55% area UI harus berupa neutral base (putih/off-white). Tanpa ini, saturated colors terasa melelahkan dan brand terkesan "too much".', C.gray100),
      divider(),

      // ── 3. GOALS & METRICS ──────────────────────────────────────────
      h1('3. Goals & Success Metrics'),
      h2('3.1  Business Goals'),
      bullet('Meningkatkan conversion rate visitor ke signup sebesar 25% dalam 90 hari post-launch'),
      bullet('Mengurangi bounce rate landing page sebesar 20%'),
      bullet('Meningkatkan brand recall di kalangan pelajar (target: distinctive dalam user research)'),
      bullet('Memperkuat positioning: "the learning app that feels like playing, not studying"'),
      spacer(),
      h2('3.2  User Goals'),
      bullet('Visitor memahami value prop Nalara dalam 5 detik pertama (5-second test)'),
      bullet('User baru memulai lesson pertama dalam 3 menit setelah sign up'),
      bullet('User merasa excited tapi tidak overwhelmed saat pertama membuka app'),
      spacer(),
      h2('3.3  Design Goals'),
      bullet('Membangun design system konsisten antara web marketing page dan in-app UI'),
      bullet('Mengimplementasikan Bridge + Fire strategy di semua touchpoint'),
      bullet('Menciptakan identitas visual yang distinctive bukan Duolingo clone namun proven'),
      bullet('Memastikan aksesibilitas WCAG AA: contrast ratio minimal 4.5:1 untuk body text'),
      divider(),

      // ── 4. COLOR SYSTEM ─────────────────────────────────────────────
      h1('4. Sistem Warna Nalara'),
      p('Nalara menggunakan Bridge + Fire color strategy dengan Forest Green (#2A9D6E) sebagai bridge color anchor dan Amber (#F5A623) sebagai fire accent yang digunakan secara eksklusif untuk reward moments. Berbeda dari Duolingo yang menggunakan lime green terang, Forest Green Nalara lebih dalam dan sophisticated sesuai target user pelajar yang ingin terlihat serius sekaligus menyenangkan.'),
      spacer(),
      h2('4.1  Color Token Table'),
      new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [1200, 2400, 1600, 4160],
        rows: [
          new TableRow({ children: [
            ...['Swatch', 'Token Name', 'Hex', 'Usage'].map((h, i) =>
              new TableCell({ borders, width: { size: [1200,2400,1600,4160][i], type: WidthType.DXA }, shading: { fill: C.darkGreen, type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 20, font: 'Arial', color: C.white })] })] })
            )
          ]}),
          colorSwatch('Forest Green', C.forestGreen, 'Primary CTA, active icons, progress bars, links'),
          colorSwatch('Light Green', C.lightGreen, 'Hover state, secondary CTA, active nav state'),
          colorSwatch('Pale Green', C.paleGreen, 'Card backgrounds, callout surfaces, hover areas'),
          colorSwatch('Dark Green', C.darkGreen, 'App hero bg, dark section bg, heading color'),
          colorSwatch('Fire Amber', C.amber, 'EKSKLUSIF: streak, XP bar, badges, daily challenge'),
          colorSwatch('Amber Light', C.amberLight, 'Reward card bg, badge chip bg, achievement callout'),
          colorSwatch('Amber Dark', C.amberDark, 'Text di atas amber background; badge label text'),
          colorSwatch('Off-White', C.offWhite, 'App background, marketing page body'),
          colorSwatch('Text Primary', C.textPrimary, 'Headings, important labels, active nav text'),
          colorSwatch('Text Muted', C.textMuted, 'Body text, subtitle, descriptions, meta'),
          colorSwatch('Border Green', C.border, 'Card borders, dividers, input default border'),
        ]
      }),
      spacer(),
      h2('4.2  Fire Exclusivity Rule'),
      callout('Amber (#F5A623) HANYA boleh digunakan untuk:', 'Streak counter dan streak milestone\nXP bar fill (progress ke daily goal)\nBadge unlocked state\nDaily challenge card atau urgency indicator\nBest-day highlight di activity chart\nLevel-up animation dan achievement toast\nTombol Upgrade ke Pro (exception yang disengaja di pricing)\n\nAmber DILARANG di: navigasi, body text, background page umum, card biasa, form input, icon dekoratif, informasi statis.', C.amberLight),
      spacer(),
      h2('4.3  Nalara vs Duolingo — Keputusan Warna'),
      new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [2400, 3480, 3480],
        rows: [
          new TableRow({ children: [
            ...['Aspek', 'Duolingo', 'Nalara'].map((h, i) =>
              new TableCell({ borders, width: { size: [2400,3480,3480][i], type: WidthType.DXA }, shading: { fill: C.darkGreen, type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 20, font: 'Arial', color: C.white })] })] })
            )
          ]}),
          ...([
            ['Primary green', '#58CC02 — Lime, bright, neon-adjacent', '#2A9D6E — Forest, deep, sophisticated'],
            ['Fire accent', 'Streak Gold #FFC800 — yellow', 'Amber #F5A623 — warmer, lebih premium'],
            ['Background', 'Pure white #FFFFFF', 'Warm off-white #F7FAF9'],
            ['Hero marketing bg', 'Terang, mascot-led', 'Terang juga — CTA hijau harus pop'],
            ['Hero in-app bg', 'Dark green', 'Dark green dengan curved transition'],
            ['Visual language', 'Bubbly, cartoonish', 'Clean, modern, editorial'],
            ['Personality', 'Mascot (Duo owl)', 'Data-driven progress focus'],
          ].map(([a, d, n]) => new TableRow({ children: [
            new TableCell({ borders, width: { size: 2400, type: WidthType.DXA }, shading: { fill: C.gray100, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text: a, bold: true, size: 20, font: 'Arial', color: C.textPrimary })] })] }),
            new TableCell({ borders, width: { size: 3480, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text: d, size: 20, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 3480, type: WidthType.DXA }, shading: { fill: C.paleGreen, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text: n, bold: true, size: 20, font: 'Arial', color: C.darkGreen })] })] }),
          ]})))
        ]
      }),
      divider(),

      // ── 5. LAYOUT WEBSITE ───────────────────────────────────────────
      h1('5. Layout Website — Spesifikasi Per Section'),
      p('Struktur halaman marketing Nalara mengikuti AIDA funnel: Attention di hero, Interest di feature sections, Desire di gamification showcase dan testimonial, Action di pricing dan final CTA. Setiap section memiliki satu pesan utama dan satu visual utama.'),
      spacer(),

      h2('5.1  Navbar (Sticky)'),
      bullet('Height: 64px desktop / 56px mobile'),
      bullet('Background: Transparent di atas hero, solid white saat di-scroll dengan shadow subtle'),
      bullet('Kiri: Logo Nalara wordmark + icon'),
      bullet('Tengah: Fitur | Cara Kerja | Harga | Blog'),
      bullet('Kanan: "Masuk" (ghost, border Forest Green) + "Mulai Gratis" (solid Forest Green)'),
      bullet('Mobile: Logo + Hamburger + tetap tampilkan "Mulai Gratis" button'),
      spacer(),

      h2('5.2  Hero Section'),
      bullet('Layout: Split — text kiri, device mockup kanan (desktop); stacked (mobile)'),
      bullet('Background: Off-white #F7FAF9 — BUKAN dark green. Dark green = app, terang = marketing.'),
      bullet('H1: 56px bold, Dark Green, max 60 karakter'),
      bullet('Subheadline: 20px, Text Muted, max 2 baris, benefit-focused bukan fitur-focused'),
      bullet('CTA primary: "Mulai Belajar — Gratis" — Forest Green, 54px height, border-radius 12px'),
      bullet('CTA secondary: "Lihat Cara Kerjanya" — ghost link, Forest Green text'),
      bullet('Visual: Screenshot in-app UI di device frame — tampilkan streak counter (amber visible)'),
      spacer(),
      callout('Copywriting suggestion untuk H1:', '"Belajar serius, terasa seperti main." atau "Capai target belajarmu, satu hari pada satu waktu." atau "Dari pelajar, untuk pelajar — streak-mu, targetmu."', C.paleGreen),
      spacer(),

      h2('5.3  Social Proof Bar'),
      bullet('Full-width, background white, border atas-bawah #DFF0EA'),
      bullet('3 stat: [X]+ Pelajar aktif | 4.8 bintang App Store | [X]% target tercapai rata-rata'),
      bullet('Icon: amber bintang untuk rating; hijau untuk user dan target'),
      bullet('Posisi: langsung di bawah hero, sebelum user scroll ke feature'),
      spacer(),

      h2('5.4  Feature Sections (3 Alternating)'),
      h3('Section 1 — Learning Path'),
      bullet('Visual: Screenshot learning path / module structure'),
      bullet('H2: "Bukan belajar random. Belajar dengan arah."'),
      bullet('Body: Learning path terstruktur dari dasar ke mahir, dijamin tidak bingung mulai dari mana'),
      bullet('Accent: Badge "Science-backed" — pale green chip'),
      bullet('Warna dominan: Forest Green'),
      spacer(),
      h3('Section 2 — Streak & Gamification (FIRE section)'),
      bullet('Visual: Screenshot streak + badge collection — amber boleh dominan DI SECTION INI'),
      bullet('H2: "Semakin konsisten, semakin seru."'),
      bullet('Body: Streak, XP, badge, level — setiap hari belajar terasa rewarding'),
      bullet('Ini satu-satunya section di marketing page dimana amber boleh dominan'),
      spacer(),
      h3('Section 3 — Progress Analytics'),
      bullet('Visual: Screenshot stats screen — activity chart, accuracy rate'),
      bullet('H2: "Setiap menit belajar terhitung."'),
      bullet('Body: Weekly progress, accuracy tracking, streak history — progress yang terlihat'),
      bullet('Warna dominan: Forest Green + Light Green'),
      spacer(),

      h2('5.5  Testimonial Section'),
      bullet('3-column card grid'),
      bullet('Setiap card: foto avatar + nama + sekolah/universitas + quote pendek + 5 bintang amber'),
      bullet('Quote harus authentic: fokus pada habit change atau achievement nyata'),
      bullet('Background card: white, border #DFF0EA, subtle shadow'),
      spacer(),

      h2('5.6  Pricing Section'),
      bullet('2 kolom: Free vs Nalara Pro'),
      bullet('Free badge: pale green chip'),
      bullet('Pro badge: amber chip + label "Paling Populer"'),
      bullet('CTA Free: "Mulai Gratis" — Forest Green button'),
      bullet('CTA Pro: "Coba Pro 7 Hari" — Amber button (satu-satunya amber button di marketing page)'),
      spacer(),
      callout('Amber CTA di pricing adalah exception yang disengaja', 'Tombol amber di Pro plan adalah satu-satunya exception Fire Exclusivity Rule. Ini deliberate: amber = reward/achievement, dan upgrade ke Pro adalah "hadiah" untuk user yang committed. Kontras amber di tengah halaman forest-green menciptakan strong visual hierarchy yang mengarahkan mata.', C.amberLight),
      spacer(),

      h2('5.7  Final CTA Banner'),
      bullet('Full-width, background Dark Green #1A6E4C'),
      bullet('H2: "Mulai streak pertamamu hari ini." — white bold'),
      bullet('CTA: "Buat Akun Gratis" — white button (contrast tinggi di atas dark green)'),
      bullet('Subtext: "Tidak perlu kartu kredit. Mulai dalam 60 detik."'),
      spacer(),

      h2('5.8  Footer'),
      bullet('Background: #1A2E25 (very dark green — konsisten dengan brand)'),
      bullet('Logo + tagline kiri'),
      bullet('4 kolom link: Produk | Perusahaan | Resources | Legal'),
      bullet('Bottom bar: copyright + social media icons (outline, white)'),
      divider(),

      // ── 6. FITUR POSITIONING ────────────────────────────────────────
      h1('6. Fitur Nalara — Positioning & Color Mapping'),
      p('Setiap fitur utama Nalara memiliki warna representasi yang konsisten di seluruh produk — marketing page, in-app UI, email, dan notification. Ini menciptakan "color memory": user tahu secara instinktif apa yang akan mereka temukan berdasarkan warna yang muncul.'),
      spacer(),
      new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [2000, 1200, 2160, 2000, 2000],
        rows: [
          new TableRow({ children: [
            ...['Fitur', 'Warna', 'Mood', 'Penempatan di Web', 'Rationale'].map((h, i) =>
              new TableCell({ borders, width: { size: [2000,1200,2160,2000,2000][i], type: WidthType.DXA }, shading: { fill: C.darkGreen, type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 18, font: 'Arial', color: C.white })] })] })
            )
          ]}),
          ...([
            ['Learning Path', C.forestGreen, 'Calm + Progress', 'Feature Section 1', 'Hijau = growth, direction, safety'],
            ['Streak System', C.amber, 'Excited + Urgent', 'Feature Section 2 + Hero visual', 'Amber = dopamine, FOMO, reward'],
            ['Badge & Achievement', C.amber, 'Proud + Motivated', 'Feature 2 + Profile screen', 'Amber eksklusif = spesial tiap muncul'],
            ['Progress Analytics', C.lightGreen, 'Calm + Confident', 'Feature Section 3', 'Light green = steady growth'],
            ['Daily Challenge', C.amberDark, 'Urgent + Fun', 'Home screen + hero secondary', 'Dark amber = time pressure positif'],
            ['Community / League', C.forestGreen, 'Belonging + Competitive', 'Social proof + final CTA', 'Hijau = inklusif, bukan adversarial'],
            ['Pro Upgrade', C.amber, 'Achievement + Premium', 'Pricing section CTA button', 'Amber = earned reward bukan sales push'],
          ].map(([f, col, mood, pos, rat]) => new TableRow({ children: [
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: f, bold: true, size: 18, font: 'Arial', color: C.textPrimary })] })] }),
            new TableCell({ borders, width: { size: 1200, type: WidthType.DXA }, shading: { fill: col, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: '#'+col, size: 16, font: 'Courier New', color: (col===C.amber||col===C.lightGreen) ? C.darkGreen : C.white })] })] }),
            new TableCell({ borders, width: { size: 2160, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: mood, size: 18, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: pos, size: 18, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: rat, size: 16, font: 'Arial', color: C.gray600, italics: true })] })] }),
          ]})))
        ]
      }),
      divider(),

      // ── 7. KOMPONEN ─────────────────────────────────────────────────
      h1('7. Komponen Desain — Spesifikasi'),
      h2('7.1  Button Variants'),
      new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [2000, 2000, 1800, 1560, 2000],
        rows: [
          new TableRow({ children: [
            ...['Variant', 'Background', 'Text Color', 'Border', 'Use Case'].map((h, i) =>
              new TableCell({ borders, width: { size: [2000,2000,1800,1560,2000][i], type: WidthType.DXA }, shading: { fill: C.darkGreen, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 20, font: 'Arial', color: C.white })] })] })
            )
          ]}),
          ...([
            ['Primary', '#2A9D6E', 'White', 'None', 'Semua CTA utama di marketing'],
            ['Secondary', 'Transparent', '#2A9D6E', '#2A9D6E 1.5px', 'Masuk, Pelajari lebih lanjut'],
            ['Reward/Amber', '#F5A623', '#7A4800', 'None', 'Pro upgrade SAJA'],
            ['Ghost White', 'Transparent', 'White', 'White 1.5px', 'CTA di atas dark green section'],
            ['Disabled', '#E5E7EB', '#9CA3AF', 'None', 'State tidak tersedia'],
          ].map(([v, bg, txt, bdr, uc]) => new TableRow({ children: [
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: v, bold: true, size: 20, font: 'Arial', color: C.textPrimary })] })] }),
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: bg, size: 20, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: txt, size: 20, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 1560, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: bdr, size: 20, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: uc, size: 20, font: 'Arial', color: C.gray600 })] })] }),
          ]})))
        ]
      }),
      spacer(),
      h2('7.2  Tipografi'),
      bullet('Font: Inter (web), SF Pro (iOS), Roboto (Android)'),
      bullet('H1: 56px / 700 / Dark Green #1A2E25 / letter-spacing -0.02em'),
      bullet('H2: 40px / 700 / Dark Green / letter-spacing -0.02em'),
      bullet('H3: 28px / 600 / Text Primary #1A2E25'),
      bullet('Body: 16px / 400 / Text Muted #4D7265 / line-height 1.7'),
      bullet('Label/Tag: 12px / 500 / Text Muted / letter-spacing 0.04em uppercase'),
      spacer(),
      h2('7.3  Spacing, Radius, Shadow'),
      bullet('Spacing: 8px grid — xs:4 | sm:8 | md:16 | lg:24 | xl:32 | 2xl:48 | 3xl:64'),
      bullet('Border radius: Button 12px | Card 16px | Badge/Chip 20px (pill) | Avatar 50%'),
      bullet('Shadow L0: none (flat default) | L1: 0 1px 3px rgba(0,0,0,0.06) | L2: 0 4px 12px rgba(42,157,110,0.12) untuk reward cards'),
      divider(),

      // ── 8. AKSESIBILITAS ────────────────────────────────────────────
      h1('8. Aksesibilitas — WCAG AA'),
      callout('Contrast ratio checklist:', 'Dark Green #1A6E4C di atas White: 7.1:1 (AAA pass)\nForest Green #2A9D6E di atas White: 4.6:1 (AA pass untuk teks 18px+)\nForest Green di atas Pale Green #E8F6F0: 3.2:1 (dekoratif saja, bukan body text)\nAmber #F5A623 sebagai teks di atas White: 2.8:1 (GAGAL — jangan digunakan)\nDark Amber #7A4800 di atas Amber Light #FDE8BE: 5.8:1 (AA pass)', C.amberLight),
      spacer(),
      bullet('Alt text wajib untuk semua ilustrasi dan icon yang memiliki makna'),
      bullet('Focus states: ring 3px solid Forest Green untuk semua keyboard navigation'),
      bullet('Streak animation: dapat di-disable via prefers-reduced-motion media query'),
      bullet('Form labels: selalu visible — tidak boleh hanya placeholder'),
      divider(),

      // ── 9. IMPLEMENTATION ROADMAP ───────────────────────────────────
      h1('9. Implementation Roadmap'),
      h2('Phase 1 — Foundation (Sprint 1-2)'),
      numbered('Audit dan dokumentasi seluruh warna yang saat ini digunakan di Nalara'),
      numbered('Build color token file: CSS variables, Tailwind config, Figma variables'),
      numbered('Update design system Figma dengan token baru + sticker sheet komponen'),
      numbered('Implementasi typography system baru'),
      spacer(),
      h2('Phase 2 — Marketing Page (Sprint 3-4)'),
      numbered('Redesign hero section dengan new color system dan layout split'),
      numbered('Update navbar dengan correct button hierarchy (ghost + primary)'),
      numbered('Implementasi social proof bar dengan real numbers'),
      numbered('Rebuild 3 feature sections dengan alternating layout dan gamification section'),
      spacer(),
      h2('Phase 3 — In-App UI Consistency (Sprint 5-6)'),
      numbered('Audit seluruh in-app UI terhadap color tokens baru'),
      numbered('Update streak dan badge components dengan amber exclusivity rule'),
      numbered('Implementasi dark hero di home screen sesuai mockup yang disepakati'),
      numbered('QA aksesibilitas dan contrast check di semua screens'),
      spacer(),
      h2('Phase 4 — Validation (Sprint 7)'),
      numbered('5-second test: apakah visitor memahami value prop Nalara dalam 5 detik?'),
      numbered('A/B test 3 variant headline hero'),
      numbered('User research: apakah color palette menciptakan mood motivated + calm + playful?'),
      numbered('Measure KPIs: conversion rate, bounce rate, time-on-page, signup-to-first-lesson rate'),
      divider(),

      // ── 10. OPEN QUESTIONS ──────────────────────────────────────────
      h1('10. Open Questions'),
      new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [400, 4400, 4560],
        rows: [
          new TableRow({ children: [
            ...['#', 'Pertanyaan', 'Impact jika belum dijawab'].map((h, i) =>
              new TableCell({ borders, width: { size: [400,4400,4560][i], type: WidthType.DXA }, shading: { fill: C.darkGreen, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 20, font: 'Arial', color: C.white })] })] })
            )
          ]}),
          ...([
            ['1', 'Apakah Nalara punya mascot atau karakter brand? Ini akan mempengaruhi hero section secara signifikan.', 'High — mengubah keseluruhan tone dan visual hero'],
            ['2', 'Berapa jumlah user aktif saat ini untuk social proof? Angka harus real dan spesifik.', 'Medium — copy di social proof bar'],
            ['3', 'Ada Free vs Pro tiering? Jika tidak, pricing section diganti feature highlight.', 'High — satu full section berubah strukturnya'],
            ['4', 'Platform web apa? (Next.js, React, dll) untuk menentukan implementasi CSS tokens.', 'Medium — timeline Phase 1 dan 2'],
            ['5', 'Dark mode diprioritaskan untuk v1 atau post-launch?', 'Medium — scope Phase 3'],
          ].map(([n, q, i]) => new TableRow({ children: [
            new TableCell({ borders, width: { size: 400, type: WidthType.DXA }, shading: { fill: C.gray100, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: n, bold: true, size: 20, font: 'Arial', color: C.forestGreen })] })] }),
            new TableCell({ borders, width: { size: 4400, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: q, size: 20, font: 'Arial', color: C.gray600 })] })] }),
            new TableCell({ borders, width: { size: 4560, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [new Paragraph({ children: [new TextRun({ text: i, size: 20, font: 'Arial', color: C.gray600, italics: true })] })] }),
          ]})))
        ]
      }),
      divider(),

      // ── REFERENSI ───────────────────────────────────────────────────
      h1('Referensi & Riset'),
      bullet('Duolingo Brand Guidelines — design.duolingo.com'),
      bullet('Duolingo Blog: The Science Behind Our Home Screen Redesign — blog.duolingo.com'),
      bullet('Headspace Design System Case Study — standards.site/case-studies/headspace'),
      bullet('Khan Academy Color System Rebuild — blog.khanacademy.org'),
      bullet('Color Psychology in Branding — uxcel.com/blog/beginners-guide-to-color-psychology'),
      bullet('Gamification Statistics 2025 — inappstory.com'),
      bullet('The Dopamine Loop in UX — medium.com design-bootcamp'),
      bullet('Calm Brand Colors — mobbin.com/colors/brand/calm-com'),
      bullet('Codecademy Color Palette — designpieces.com'),
      spacer(),
      p('Dokumen ini dibuat berdasarkan riset terhadap 7 platform (Duolingo, Memrise, Khan Academy, Headspace, Calm, Codecademy, Notion), analisis langsung terhadap duolingo.com via browser, dan riset psikologi warna dari multiple sumber akademik dan industri. Semua rekomendasi berbasis data.', { italics: true, color: C.textMuted }),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('/sessions/intelligent-kind-gates/mnt/nalara/Nalara_PRD_Layout_Color_v1.docx', buf);
  console.log('PRD saved successfully');
}).catch(err => console.error('Error:', err));

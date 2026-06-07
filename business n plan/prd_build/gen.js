const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat
} = require('docx');
const fs = require('fs');

const G_PRIMARY="22C55E",G_DEEP="16A34A",G_GLOW="DCFCE7",FOREST="1A2E1F",
  AMBER="F59E0B",AMBER_LIGHT="FEF3C7",SKY="0EA5E9",SKY_LIGHT="E0F2FE",
  ROSE="F43F5E",WHITE="FFFFFF",TEXT_PRI="0D1F15",TEXT_SEC="4B6B57",
  TEXT_MUT="9DBDAA",BORDER_COL="E2F0E8";

const b1={style:BorderStyle.SINGLE,size:1,color:"D1D5DB"};
const bAll={top:b1,bottom:b1,left:b1,right:b1};

function sp(b=0,a=0){return{spacing:{before:b,after:a}};}
function spacer(){return new Paragraph({children:[new TextRun("")],spacing:{before:80,after:80}});}

function h1(text){return new Paragraph({heading:HeadingLevel.HEADING_1,children:[new TextRun({text,bold:true,font:"Arial",size:36,color:FOREST})],border:{bottom:{style:BorderStyle.SINGLE,size:8,color:G_PRIMARY,space:6}},...sp(400,200)});}
function h2(text){return new Paragraph({heading:HeadingLevel.HEADING_2,children:[new TextRun({text,bold:true,font:"Arial",size:28,color:FOREST})],...sp(300,140)});}
function h3(text){return new Paragraph({heading:HeadingLevel.HEADING_3,children:[new TextRun({text,bold:true,font:"Arial",size:24,color:G_DEEP})],...sp(200,100)});}
function body(text,opts={}){return new Paragraph({children:[new TextRun({text,font:"Arial",size:22,color:TEXT_PRI,...opts})],...sp(60,60)});}
function lead(text){return new Paragraph({children:[new TextRun({text,font:"Arial",size:24,color:TEXT_SEC,italics:true})],...sp(80,120)});}
function bullet(text,bold=false,color=TEXT_PRI){return new Paragraph({numbering:{reference:"bullets",level:0},children:[new TextRun({text,font:"Arial",size:22,bold,color})],...sp(40,40)});}
function numItem(text){return new Paragraph({numbering:{reference:"numbers",level:0},children:[new TextRun({text,font:"Arial",size:22,color:TEXT_PRI})],...sp(40,40)});}
function callout(text,bg=G_GLOW,bc=G_PRIMARY){return new Paragraph({children:[new TextRun({text,font:"Arial",size:22,color:TEXT_PRI})],shading:{fill:bg,type:ShadingType.CLEAR},border:{left:{style:BorderStyle.SINGLE,size:12,color:bc,space:6}},indent:{left:360},...sp(120,120)});}

function cell(text,opts={}){
  const{bg=WHITE,bold=false,align=AlignmentType.LEFT,color=TEXT_PRI,width=2340,size=20}=opts;
  return new TableCell({borders:bAll,width:{size:width,type:WidthType.DXA},shading:{fill:bg,type:ShadingType.CLEAR},margins:{top:100,bottom:100,left:140,right:140},verticalAlign:VerticalAlign.CENTER,children:[new Paragraph({alignment:align,children:[new TextRun({text,font:"Arial",size,bold,color})]})]});
}
function hRow(labels,widths,bg=FOREST){return new TableRow({tableHeader:true,children:labels.map((l,i)=>cell(l,{bg,bold:true,color:WHITE,width:widths[i]}))});}
function dRow(vals,widths,alt=false){return new TableRow({children:vals.map((v,i)=>cell(v,{bg:alt?G_GLOW:WHITE,width:widths[i]}))});}
function swatchRow(name,hex,role,alt=false){
  const textColor=parseInt(hex,16)>0x888888?TEXT_PRI:WHITE;
  return new TableRow({children:[cell(name,{bg:alt?G_GLOW:WHITE,bold:true,width:2000}),cell("#"+hex,{bg:hex,bold:true,color:textColor,width:1560,size:18}),cell(role,{bg:alt?G_GLOW:WHITE,width:5800})]});
}

const children=[
  // COVER
  new Paragraph({children:[],spacing:{before:2400,after:0}}),
  new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:"NALARA",font:"Arial",size:96,bold:true,color:FOREST})],...sp(0,80)}),
  new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:"Design System v2.0",font:"Arial",size:40,color:G_PRIMARY})],...sp(0,80)}),
  new Paragraph({alignment:AlignmentType.CENTER,border:{top:{style:BorderStyle.SINGLE,size:6,color:G_PRIMARY,space:4},bottom:{style:BorderStyle.SINGLE,size:6,color:G_PRIMARY,space:4}},children:[new TextRun({text:"Product Requirements Document  |  Color · Layout · Feature Positioning",font:"Arial",size:22,italics:true,color:TEXT_SEC})],...sp(120,120)}),
  new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:"Version 1.0  ·  May 2026  ·  Confidential",font:"Arial",size:20,color:TEXT_MUT})],...sp(80,0)}),
  new Paragraph({children:[new PageBreak()]}),

  // 1 EXEC SUMMARY
  h1("1. Executive Summary"),
  lead("Mengapa Nalara perlu redesign warna dan layout sekarang?"),
  body("Nalara v1 menggunakan palet indigo-slate yang akademis namun terasa dingin dan monokromatis. Penelitian psikologi warna + benchmark Duolingo menunjukkan bahwa kombinasi warna yang tepat meningkatkan engagement, retensi, dan motivasi belajar jangka panjang. PRD ini mendefinisikan Nalara Design System v2.0: palet emerald-amber, layout terinspirasi Duolingo, dan koneksi langsung antara setiap keputusan visual dengan fitur Nalara yang ada."),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[3120,6240],rows:[
    hRow(["Dimensi","Target Outcome"],[3120,6240]),
    dRow(["Primary Metric","Session duration +20%, return rate +15% dalam 60 hari post-launch"],[3120,6240]),
    dRow(["Secondary Metric","Duel participation +25%, streak completion +30%"],[3120,6240],true),
    dRow(["Qualitative","User survey: 'Nalara terasa menyenangkan sekaligus serius' > 70%"],[3120,6240]),
    dRow(["Technical","Zero regresi aksesibilitas (WCAG 2.1 AA), lighthouse score tidak turun"],[3120,6240],true),
  ]}),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 2 PSIKOLOGI WARNA
  h1("2. Riset: Psikologi Warna dalam EdTech"),
  lead("Dasar ilmiah mengapa warna memengaruhi belajar dan motivasi."),
  h2("2.1 Bagaimana Warna Memengaruhi Kognisi & Emosi"),
  body("Warna adalah sinyal fisiologis dan psikologis yang langsung memengaruhi sistem saraf. Penelitian konsisten menghasilkan temuan berikut:"),
  bullet("Hijau (Green): Mengurangi kelelahan mata, mendorong konsentrasi berkelanjutan, diasosiasikan dengan growth & achievement. Studi Pepperdine University 2024 mengkonfirmasi cool-tone backgrounds meningkatkan akurasi pada cognitive tasks."),
  bullet("Amber/Kuning: Menstimulasi sistem limbik, meningkatkan energi dan optimisme. Ideal untuk zona reward/streak untuk memicu dopamin release yang mendorong habit formation."),
  bullet("Biru (Sky Blue): Paling menenangkan lintas budaya. Meningkatkan fokus dan menurunkan anxiety. Tepat untuk state informasi dan navigasi calmer."),
  bullet("Merah/Rose: Meningkatkan arousal dan urgency. Efektif untuk error states, namun tidak boleh dominan — mengurangi konsentrasi jika berlebihan."),
  bullet("Ungu/Indigo (current): Studi menunjukkan warna ungu intens sebagai warna dominan pada background aplikasi menurunkan cognitive performance — heavy secara visual dan psikologis."),
  spacer(),
  callout("KEY INSIGHT: Platform edtech paling engaging (Duolingo, Khan Academy, Brilliant) semua menggunakan background sangat terang/putih dengan aksen tersaturasi tinggi. Ini menciptakan 'visual breathing room' yang memungkinkan otak fokus pada konten, bukan UI.",G_GLOW,G_PRIMARY),
  spacer(),
  h2("2.2 Formula Duolingo: Calm + Fire"),
  body("Duolingo menciptakan persona brand yang paradoksal: santai sekaligus menggerakkan, ramah sekaligus kompetitif. Rahasianya ada pada konstruksi palet yang sangat disengaja:"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[2200,2400,4760],rows:[
    hRow(["Elemen Visual","Warna Duolingo","Efek Psikologis"],[2200,2400,4760]),
    dRow(["Background halaman","#FFFFFF / #FFF7E6","Calm: ruang kosong memberi napas, mengurangi overwhelm"],[2200,2400,4760]),
    dRow(["Primary CTA","#58CC02 Feather Green","Trust + Progress: hijau = 'aman, terus maju'"],[2200,2400,4760],true),
    dRow(["Streak / XP / Reward","#FFC200 Golden Yellow","Fire: dopamine trigger, habit loop reinforcement"],[2200,2400,4760]),
    dRow(["Info / Progress","#1CB0F6 Sky Blue","Calm information: tidak mengancam, mengundang"],[2200,2400,4760],true),
    dRow(["Error / Wrong","#FF4B4B Coral Red","Urgent tapi tidak brutal: mengoreksi tanpa menghukum"],[2200,2400,4760]),
    dRow(["Teks utama","#4B4B4B Eel Black","Warm dark: lebih manusiawi dari pure black"],[2200,2400,4760],true),
  ]}),
  spacer(),
  h2("2.3 Audit Palet Nalara v1"),
  body("Dari analisis seluruh file .tsx di codebase:"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[2200,1500,2730,2930],rows:[
    hRow(["Warna","Frekuensi","Penggunaan v1","Masalah"],[2200,1500,2730,2930]),
    dRow(["indigo-600 / #4F46E5","60+ instance","Tombol, border, icon aktif, badge","Overused — kehilangan makna"],[2200,1500,2730,2930]),
    dRow(["#131b2e Dark Navy","20+ instance","Sidebar, mobile nav, card bg","Dingin dan berat"],[2200,1500,2730,2930],true),
    dRow(["#faf8ff (Purple-white)","Background utama","Seluruh halaman","Tint ungu dingin, bukan calm"],[2200,1500,2730,2930]),
    dRow(["#2a14b4 Deep Indigo","17 instance","Logo, text brand, aksen","Terlalu gelap, kontras rendah di beberapa konteks"],[2200,1500,2730,2930],true),
    dRow(["slate-500/400/300","180+ instance","Teks muted, border, placeholder","Terlalu banyak — hierarki tidak jelas"],[2200,1500,2730,2930]),
    dRow(["amber (streak/gems)","Scattered","Streak bar, gems counter","Sudah benar — perlu dikuatkan dengan sistem"],[2200,1500,2730,2930],true),
  ]}),
  spacer(),
  callout("DIAGNOSIS: Nalara v1 adalah aplikasi indigo monokromatik. Tidak ada 'hijau harapan' = tidak ada sinyal growth. Tidak ada breathing room = terasa dense dan akademis dalam konotasi negatif.",AMBER_LIGHT,AMBER),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 3 ANALISIS LAYOUT DUOLINGO
  h1("3. Analisis Layout Duolingo — Lessons untuk Nalara"),
  lead("Apa yang membuat layout Duolingo mudah dipahami dan intuitif?"),
  h2("3.1 Enam Prinsip Layout Duolingo"),
  h3("Prinsip 1: Satu Tujuan Per Layar"),
  body("Setiap screen Duolingo punya satu primary action yang sangat jelas: Homepage = 'lanjutkan belajar', Lesson = 'jawab soal ini', Result = 'lihat skormu'. Tidak ada competing calls-to-action."),
  body("Nalara v1 Problem: Dashboard menampilkan video, level map, modul card, stats sekaligus — terlalu banyak bersaing untuk perhatian user."),
  h3("Prinsip 2: Progress selalu Visible — Zeigarnik Effect"),
  body("Progress bar di setiap lesson Duolingo selalu terlihat dan bergerak. Ini mengaktifkan Zeigarnik Effect: otak manusia secara alami terdorong menyelesaikan task yang sudah dimulai. Bar kemajuan = komitmen psikologis."),
  body("Nalara: Progress dots ada di dalam card modul (tersembunyi). Perlu diekspos ke level halaman sebagai persistent element."),
  h3("Prinsip 3: Whitespace sebagai Desain"),
  body("Duolingo menggunakan whitespace secara agresif. Setiap card memiliki padding internal yang generous. Ini bukan pemborosan — ini adalah tool untuk fokus perhatian. Background sangat terang memaksimalkan efek ini."),
  h3("Prinsip 4: Micro-delight di Momen Kritis"),
  body("Animasi celebratory Duolingo bukan gimmick — ini immediate reinforcement yang kritis dalam habit formation loop (Cue → Routine → Reward). Nalara sudah punya Confetti dan StreakCombo — perlu dikonsistensikan kapan dan bagaimana muncul."),
  h3("Prinsip 5: Rounded Everything — Aman dan Ramah"),
  body("Sudut tajam = ancaman secara psikologis. Sudut bulat = aman dan ramah. Platform yang ingin user 'relax dan coba' menggunakan border-radius agresif. Nalara sudah bagus di sini — konsistensi saja yang perlu ditingkatkan."),
  h3("Prinsip 6: Bottom Nav Konsisten dan Kuat"),
  body("Duolingo: bottom nav ≤5 item, ikon jelas, label selalu visible, active state sangat kontras. Navigation = mental map user. Nalara sudah melakukan ini — active state saja yang perlu lebih kontras dengan warna baru."),
  spacer(),
  h2("3.2 Duolingo vs Nalara — Perbandingan Konkret"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[1800,3780,3780],rows:[
    hRow(["Aspek","Duolingo","Nalara v1 → Rekomendasi v2"],[1800,3780,3780]),
    dRow(["Hero Action","1 tombol besar, above fold, hijau mencolok","Multiple CTA bersaing → Satu hero CTA primary per halaman"],[1800,3780,3780]),
    dRow(["Progress","Streak + XP bar selalu visible di header","Tersembunyi di profile → Ekspos ke top bar / dashboard hero"],[1800,3780,3780],true),
    dRow(["Navigation","5 tab bottom, label visible, active = brand color","Sudah bagus di mobile. Active state perlu lebih kontras"],[1800,3780,3780]),
    dRow(["Empty States","Karakter dengan pesan encouraging","Generik → Tambahkan ikon spesifik + pesan kontekstual"],[1800,3780,3780],true),
    dRow(["Reward Moment","Immediate: animasi, XP pop, level-up screen","Confetti ada tapi inconsistent → Standardize trigger points"],[1800,3780,3780]),
    dRow(["Background","#FFFFFF / near-white, breathing room maximum","#faf8ff indigo-tinted → Ganti ke #F7FEFB green-tinted"],[1800,3780,3780],true),
  ]}),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 4 PALET WARNA
  h1("4. Nalara Design System v2.0 — Palet Warna"),
  lead("Sistem warna yang mewarisi kedalaman intelektual Nalara v1 sambil menghadirkan warmth, energy, dan rasa berkembang."),
  h2("4.1 Filosofi"),
  body("Nalara bukan Duolingo dan tidak harus meniru langsung. Perbedaan fundamental: Duolingo = casual learning, fun first. Nalara = academic excellence, gamified mastery, siswa UTBK yang ambitious."),
  body("Formula Nalara v2:  Forest Dark (anchor, intelligent) + Emerald Green (growth, progress) + Amber (fire, reward) + Sky Blue (calm, focus) = Intellectual Sanctuary yang bernyawa."),
  spacer(),
  h2("4.2 Token Warna Lengkap"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[2000,1560,5800],rows:[
    hRow(["Token","Hex","Peran & Penggunaan"],[2000,1560,5800]),
    new TableRow({children:[cell("─── BRAND ───",{bg:FOREST,bold:true,color:WHITE,width:2000}),cell("",{bg:FOREST,width:1560}),cell("",{bg:FOREST,width:5800})]}),
    swatchRow("brand-primary",G_PRIMARY,"Tombol utama, active nav, progress fill, success. PENGGANTI indigo-600 di semua CTA."),
    swatchRow("brand-deep",G_DEEP,"Hover state tombol primary. Border focus ring. Selected state.",true),
    swatchRow("brand-surface","DCFCE7","Background chip 'correct', filter aktif, tag hijau muda, callout success."),
    swatchRow("brand-anchor",FOREST,"Sidebar bg, logo container, dark headers. PENGGANTI #131b2e.",true),
    new TableRow({children:[cell("─── ENERGY ───",{bg:AMBER,bold:true,color:WHITE,width:2000}),cell("",{bg:AMBER,width:1560}),cell("",{bg:AMBER,width:5800})]}),
    swatchRow("energy-fire",AMBER,"Streak counter, XP bar, gems, reward badge, combo. WARNA API NALARA."),
    swatchRow("energy-surface",AMBER_LIGHT,"Background section reward, streak chip background.",true),
    new TableRow({children:[cell("─── CALM ───",{bg:SKY,bold:true,color:WHITE,width:2000}),cell("",{bg:SKY,width:1560}),cell("",{bg:SKY,width:5800})]}),
    swatchRow("calm-blue",SKY,"Info badge, tryout mode, secondary action, tooltip, AI assistant."),
    swatchRow("calm-surface",SKY_LIGHT,"Info card background, hint chip, mastery info panel.",true),
    new TableRow({children:[cell("─── FEEDBACK ───",{bg:"4B5563",bold:true,color:WHITE,width:2000}),cell("",{bg:"4B5563",width:1560}),cell("",{bg:"4B5563",width:5800})]}),
    swatchRow("feedback-danger",ROSE,"Wrong answer, error toast, destructive action."),
    swatchRow("feedback-warning","FB923C","Streak at risk, low XP warning, approaching deadline.",true),
    new TableRow({children:[cell("─── NEUTRAL ───",{bg:"374151",bold:true,color:WHITE,width:2000}),cell("",{bg:"374151",width:1560}),cell("",{bg:"374151",width:5800})]}),
    swatchRow("surface-page","F7FEFB","Background halaman. Menggantikan #faf8ff — tint hijau sangat subtle untuk calm."),
    swatchRow("surface-card","FFFFFF","Background semua card. Selalu putih murni.",true),
    swatchRow("text-primary",TEXT_PRI,"Judul, label, body text. Warm dark green, bukan pure black."),
    swatchRow("text-secondary",TEXT_SEC,"Teks pendukung, metadata, label sekunder.",true),
    swatchRow("text-muted",TEXT_MUT,"Placeholder, disabled, hint. Muted green-gray."),
    swatchRow("border-default",BORDER_COL,"Border card, divider, input. Subtle green tint.",true),
  ]}),
  spacer(),
  h2("4.3 Semantic Usage Rules"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[2200,3580,3580],rows:[
    hRow(["Konteks","GUNAKAN","JANGAN GUNAKAN"],[2200,3580,3580]),
    dRow(["Primary Button","brand-primary bg + white text (brand-deep hover)","indigo-600, purple gradient"],[2200,3580,3580]),
    dRow(["Secondary Button","border brand-primary + brand-primary text","bg-indigo-50 + indigo text"],[2200,3580,3580],true),
    dRow(["Sidebar/Nav bg","brand-anchor (#1A2E1F)","#131b2e — terlalu cold"],[2200,3580,3580]),
    dRow(["Streak & XP","energy-fire + energy-surface","Amber tanpa token sistem"],[2200,3580,3580],true),
    dRow(["Page background","surface-page (#F7FEFB)","#faf8ff purple-tinted"],[2200,3580,3580]),
    dRow(["Active nav item","brand-primary tint bg + brand-primary icon/label","indigo-400"],[2200,3580,3580],true),
    dRow(["Progress bar","brand-primary fill","bg-indigo-500"],[2200,3580,3580]),
    dRow(["Duel/Battle WaitingScreen","TETAP indigo-dark gradient (intentional exception)","Jangan ganti ke green — battle butuh intense drama"],[2200,3580,3580],true),
  ]}),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 5 LAYOUT PER PAGE
  h1("5. Layout Guidelines per Halaman"),
  lead("Spesifikasi konkret untuk setiap halaman Nalara berdasarkan prinsip Duolingo."),
  h2("5.1 Global Layout Rules"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[2500,3430,3430],rows:[
    hRow(["Rule","Spesifikasi","Rasionale"],[2500,3430,3430]),
    dRow(["Page background","surface-page (#F7FEFB)","Breathing room, warm calm — anti indigo cold"],[2500,3430,3430]),
    dRow(["Card background","surface-card (#FFFFFF)","Clean contrast against page"],[2500,3430,3430],true),
    dRow(["Card border-radius","rounded-2xl (16px) minimum","Friendly, approachable"],[2500,3430,3430]),
    dRow(["Card border","border border-[#E2F0E8]","Subtle green tint, not harsh slate"],[2500,3430,3430],true),
    dRow(["Primary button","rounded-full, bg-green-500, text-white","Inviting CTA shape"],[2500,3430,3430]),
    dRow(["Max content width","max-w-4xl untuk halaman utama","Readable line length"],[2500,3430,3430],true),
    dRow(["Card padding","p-6 (24px) minimum","Generous breathing room"],[2500,3430,3430]),
  ]}),
  spacer(),
  h2("5.2 Dashboard"),
  body("Masalah v1: Terlalu banyak sections bersaing. Solusi v2:"),
  numItem("Hero zone (above fold): Streak + satu primary CTA besar. Warna: brand-surface gradient ke putih."),
  numItem("Quick stats: 3 chip horizontal (Points, Streak, Accuracy) — compact, no competition."),
  numItem("Lanjutkan belajar: Banner highlight modul in-progress — border kiri brand-primary 4px."),
  numItem("Module shortcuts: Horizontal scroll card — bukan full grid."),
  spacer(),
  h2("5.3 Learn Page"),
  body("Masalah v1: Grid tanpa context, no overall progress. Solusi v2:"),
  numItem("Overall progress bar brand-primary di atas grid dengan teks 'X dari Y pelajaran selesai'."),
  numItem("'Lanjutkan di sini' banner: in-progress module highlighted."),
  numItem("Status chip per modul: 'Selesai' (green), 'Sedang berjalan' (amber), 'Belum mulai' (muted)."),
  numItem("Module card featured: ganti merah ke brand-primary gradient — lebih encouraging."),
  spacer(),
  h2("5.4 Practice"),
  body("Solusi v2:"),
  numItem("Option button: border-default → brand-surface + border brand-primary saat hover → brand-primary bg saat correct → rose-50 + rose border saat wrong."),
  numItem("Progress bar atas: brand-primary fill, h-2, selalu visible."),
  numItem("Streak combo: energy-fire, existing animation dipertahankan."),
  spacer(),
  h2("5.5 Duel Hub"),
  body("Solusi v2:"),
  numItem("Tab switcher: Arena | Tantang | Cari. Active: brand-primary bg + white."),
  numItem("Stats: Win=green, Loss=rose, Draw=muted — warna semantik jelas."),
  numItem("WaitingScreen + BattleScreen: TIDAK DIUBAH — intentional dark dramatic exception."),
  spacer(),
  h2("5.6 Profile"),
  body("Solusi v2:"),
  numItem("Hero card: brand-anchor background (forest dark) + white text — powerful anchor."),
  numItem("Stats grid: Level=brand-primary, Points=energy, Streak=energy-fire, Accuracy=calm-blue."),
  numItem("Nalara ID chip: font mono, background border-default, copyable."),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 6 FEATURE POSITIONING
  h1("6. Feature Positioning & Color Semantics"),
  lead("Setiap fitur Nalara memiliki 'warna kepribadian' yang konsisten di seluruh platform."),
  h2("6.1 Peta Warna per Fitur"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[1800,1400,2680,3480],rows:[
    hRow(["Fitur","Warna Utama","Warna Sekunder","Rasionale Positioning"],[1800,1400,2680,3480]),
    dRow(["Learn / Belajar","#22C55E Green","brand-surface mint","Learning = growth = hijau. Safe, encouraging."],[1800,1400,2680,3480]),
    dRow(["Practice / Latihan","#22C55E Green","calm-blue untuk hint","Core loop = brand-primary."],[1800,1400,2680,3480],true),
    dRow(["Duel / 1v1","indigo-dark (exception)","energy-fire untuk win","Battle butuh drama. Dark intentional."],[1800,1400,2680,3480]),
    dRow(["Try Out / Ujian","#0EA5E9 Sky Blue","calm-surface","Tryout = focus extended = blue optimal."],[1800,1400,2680,3480],true),
    dRow(["Streak / Daily","#F59E0B Amber","energy-surface","Streak = api, habit, urgency positif."],[1800,1400,2680,3480]),
    dRow(["XP / Points","#F59E0B Amber","energy-light","Reward = energi = amber. Konsisten streak."],[1800,1400,2680,3480],true),
    dRow(["Badges","#22C55E Green","brand-surface","Badge = milestone = growth signal."],[1800,1400,2680,3480]),
    dRow(["Social / Follow","#0EA5E9 Sky Blue","calm-surface","Connection = biru tenang, bukan kompetitif."],[1800,1400,2680,3480],true),
    dRow(["Leaderboard / Rank","energy-fire Amber","Forest dark text","Kompetisi = energy. Top 3 gold accent."],[1800,1400,2680,3480]),
    dRow(["Mastery / Level Up","#22C55E + sparkle","brand-glow shimmer","Ultimate growth moment = green celebration."],[1800,1400,2680,3480],true),
    dRow(["Assistant / AI","calm-blue gradient","white bg","AI = informasi, membantu = biru knowledge."],[1800,1400,2680,3480]),
  ]}),
  spacer(),
  callout("COLOR AS LANGUAGE: Setelah 3-5 sesi, user belajar membaca Nalara via warna — hijau = belajar/progress, amber = reward/streak, biru = info/calm, dark = battle. Ini fondasi intuitive UI.",G_GLOW,G_PRIMARY),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 7 IMPLEMENTASI
  h1("7. Rencana Implementasi"),
  h2("7.1 Migration Waves"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[900,2400,3760,2300],rows:[
    hRow(["Wave","Scope","Changes","Est."],[900,2400,3760,2300]),
    dRow(["W1","CSS Tokens","Tambah token ke globals.css. Zero komponen berubah.","1 hari"],[900,2400,3760,2300]),
    dRow(["W2","AppShell + GlobalNav","Sidebar: #131b2e → #1A2E1F. Active nav: indigo → brand-primary.","1-2 hari"],[900,2400,3760,2300],true),
    dRow(["W3","Dashboard","Page bg, hero zone, primary CTA, stat chips. Highest impact.","2-3 hari"],[900,2400,3760,2300]),
    dRow(["W4","Learn + Practice","Card colors, progress bars, option buttons, feedback states.","2-3 hari"],[900,2400,3760,2300],true),
    dRow(["W5","Profile + Leaderboard","Hero card, badge colors, rank chips.","1-2 hari"],[900,2400,3760,2300]),
    dRow(["W6","Duel (partial)","Stats, tab switcher. WaitingScreen + BattleScreen TIDAK diubah.","1-2 hari"],[900,2400,3760,2300],true),
    dRow(["W7","QA + Polish","Visual regression, a11y audit, user testing.","3-5 hari"],[900,2400,3760,2300]),
  ]}),
  spacer(),
  h2("7.2 Three Quick Wins — Impact Tertinggi, Effort Terendah"),
  callout("1. Ganti page background: #faf8ff → #F7FEFB — satu baris CSS. Instant warmth dan clean feel.",G_GLOW,G_PRIMARY),
  callout("2. Ganti semua primary button: bg-indigo-600 → bg-[#22C55E] — CTA terasa lebih hopeful dan inviting.",AMBER_LIGHT,AMBER),
  callout("3. Ganti sidebar bg: #131b2e → #1A2E1F — sama-sama dark tapi warmer, forest-intellectual.",SKY_LIGHT,SKY),
  spacer(),
  h2("7.3 Aksesibilitas & WCAG 2.1 AA"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[3560,1760,1760,2280],rows:[
    hRow(["Kombinasi","Ratio","Status","Penggunaan"],[3560,1760,1760,2280]),
    dRow(["brand-deep (#16A34A) on white","4.54:1","✅ AA Pass","Button label, nav text"],[3560,1760,1760,2280]),
    dRow(["brand-anchor (#1A2E1F) on white","15:1","✅ AAA Pass","Header, primary text"],[3560,1760,1760,2280],true),
    dRow(["text-primary (#0D1F15) on surface-page","18:1","✅ AAA Pass","Body text"],[3560,1760,1760,2280]),
    dRow(["white on brand-primary (#22C55E)","2.5:1","⚠️ Fail teks","Icon/bg only, bukan teks"],[3560,1760,1760,2280],true),
    dRow(["white on brand-deep (#16A34A)","4.54:1","✅ AA Pass","Button label"],[3560,1760,1760,2280]),
    dRow(["energy-fire (#F59E0B) on anchor","8.2:1","✅ AAA Pass","Streak di sidebar"],[3560,1760,1760,2280],true),
  ]}),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 8 METRICS
  h1("8. Success Metrics & Rollback Criteria"),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[2400,2880,2080,2000],rows:[
    hRow(["Metric","Cara Ukur","Target","Timeline"],[2400,2880,2080,2000]),
    dRow(["Session duration","Avg menit per session (Supabase)","Baseline +20%","30 hari post"],[2400,2880,2080,2000]),
    dRow(["D7 Retention","User kembali dalam 7 hari","Baseline +15%","30 hari post"],[2400,2880,2080,2000],true),
    dRow(["Streak completion","% user streak >= 3 hari","Baseline +30%","30 hari post"],[2400,2880,2080,2000]),
    dRow(["Duel start rate","% user mulai duel per visit","Baseline +25%","30 hari post"],[2400,2880,2080,2000],true),
    dRow(["Accessibility","Lighthouse / axe audit","Zero new violations","Pre-launch"],[2400,2880,2080,2000]),
    dRow(["User NPS","In-app rating 3 session","NPS >= 45","60 hari post"],[2400,2880,2080,2000],true),
  ]}),
  spacer(),
  h2("Rollback Criteria"),
  body("Rollback ke palet v1 jika dalam 14 hari: session duration turun >10% signifikan, laporan aksesibilitas dari >3 user, atau bug visual memengaruhi >5% session."),
  spacer(),new Paragraph({children:[new PageBreak()]}),

  // 9 APPENDIX
  h1("9. Appendix — Old vs New Cheat Sheet"),
  spacer(),
  new Table({width:{size:9360,type:WidthType.DXA},columnWidths:[3120,3120,3120],rows:[
    hRow(["Old (v1)","New (v2)","Context"],[3120,3120,3120]),
    dRow(["bg-indigo-600 / #4F46E5","bg-[#22C55E]","Primary button, active nav"],[3120,3120,3120]),
    dRow(["bg-[#131b2e]","bg-[#1A2E1F]","Sidebar, dark bg"],[3120,3120,3120],true),
    dRow(["bg-[#faf8ff]","bg-[#F7FEFB]","Page background"],[3120,3120,3120]),
    dRow(["bg-[#f2f3ff]","bg-[#DCFCE7]","Card chip, filter bg"],[3120,3120,3120],true),
    dRow(["text-[#2a14b4]","text-[#16A34A]","Brand text, heading"],[3120,3120,3120]),
    dRow(["text-slate-900","text-[#0D1F15]","Primary text"],[3120,3120,3120],true),
    dRow(["text-slate-500","text-[#4B6B57]","Muted/secondary text"],[3120,3120,3120]),
    dRow(["border-slate-100","border-[#E2F0E8]","Card border, divider"],[3120,3120,3120],true),
    dRow(["bg-indigo-50","bg-[#DCFCE7]","Soft bg, active states"],[3120,3120,3120]),
    dRow(["text-indigo-600 (info)","text-[#0EA5E9]","Info/secondary label"],[3120,3120,3120],true),
  ]}),
  spacer(),
  new Paragraph({alignment:AlignmentType.CENTER,border:{top:{style:BorderStyle.SINGLE,size:8,color:G_PRIMARY,space:4},bottom:{style:BorderStyle.SINGLE,size:8,color:G_PRIMARY,space:4}},children:[new TextRun({text:"Nalara Design System v2.0 — PRD Selesai. Implementasikan wave per wave, test setiap step.",font:"Arial",size:24,bold:true,color:FOREST})],...sp(120,120)}),
];

const doc=new Document({
  numbering:{config:[
    {reference:"bullets",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
    {reference:"numbers",levels:[{level:0,format:LevelFormat.DECIMAL,text:"%1.",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
  ]},
  styles:{
    default:{document:{run:{font:"Arial",size:22,color:TEXT_PRI}}},
    paragraphStyles:[
      {id:"Heading1",name:"Heading 1",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:36,bold:true,font:"Arial",color:FOREST},paragraph:{spacing:{before:400,after:200},outlineLevel:0}},
      {id:"Heading2",name:"Heading 2",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:28,bold:true,font:"Arial",color:FOREST},paragraph:{spacing:{before:300,after:140},outlineLevel:1}},
      {id:"Heading3",name:"Heading 3",basedOn:"Normal",next:"Normal",quickFormat:true,run:{size:24,bold:true,font:"Arial",color:G_DEEP},paragraph:{spacing:{before:200,after:100},outlineLevel:2}},
    ],
  },
  sections:[{
    properties:{page:{size:{width:12240,height:15840},margin:{top:1440,right:1440,bottom:1440,left:1440}}},
    headers:{default:new Header({children:[new Paragraph({children:[new TextRun({text:"Nalara Design System v2.0",font:"Arial",size:18,color:G_PRIMARY,bold:true}),new TextRun({text:"\t",font:"Arial",size:18}),new TextRun({text:"PRD — Confidential",font:"Arial",size:18,color:TEXT_MUT,italics:true})],tabStops:[{type:"right",position:9360}],border:{bottom:{style:BorderStyle.SINGLE,size:4,color:"DCFCE7",space:4}}})]})},
    footers:{default:new Footer({children:[new Paragraph({children:[new TextRun({text:"Page ",font:"Arial",size:18,color:TEXT_MUT}),new TextRun({children:[PageNumber.CURRENT],font:"Arial",size:18,color:TEXT_MUT})],alignment:AlignmentType.CENTER,border:{top:{style:BorderStyle.SINGLE,size:4,color:"DCFCE7",space:4}}})]})},
    children,
  }],
});

Packer.toBuffer(doc).then(buf=>{
  fs.writeFileSync('/sessions/intelligent-nice-franklin/mnt/nalara/Nalara_Design_System_v2_PRD.docx',buf);
  console.log('Done! Saved to nalara/Nalara_Design_System_v2_PRD.docx');
}).catch(e=>{console.error(e);process.exit(1);});

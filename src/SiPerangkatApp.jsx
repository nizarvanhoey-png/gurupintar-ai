import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Layers,
  ClipboardList,
  HelpCircle,
  Library,
  Printer,
  Download,
  Key,
  Sparkles,
  Save,
  Trash2,
  Plus,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  Check,
  RefreshCw,
  Settings,
  School,
  Award,
  Sliders,
  FileCheck,
  ExternalLink,
  X,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Edit3
} from 'lucide-react';

const STORAGE_KEY = 'siperangkat_app_v3_state';
const API_KEY_STORAGE = 'siperangkat_gemini_api_key';
const MODEL_STORAGE = 'siperangkat_gemini_model';

const KKO_REFERENCE = {
  'C1 (Mengingat)': ['Menyebutkan', 'Mengidentifikasi', 'Menunjukkan', 'Mendaftar', 'Menandai'],
  'C2 (Memahami)': ['Menjelaskan', 'Mengklasifikasikan', 'Merangkum', 'Membandingkan', 'Mencontohkan'],
  'C3 (Mengaplikasikan)': ['Menerapkan', 'Menggunakan', 'Mendemonstrasikan', 'Menentukan', 'Menyelesaikan'],
  'C4 (Menganalisis)': ['Menganalisis', 'Membedakan', 'Menelaah', 'Menguraikan', 'Menyimpulkan'],
  'C5 (Mengevaluasi)': ['Mengevaluasi', 'Menilai', 'Membuktikan', 'Mempertimbangkan', 'Mengkritisi'],
  'C6 (Mencipta)': ['Merancang', 'Menyusun', 'Membuat', 'Mengembangkan', 'Memproduksi']
};

const DEFAULT_IDENTITAS = {
  namaSekolah: 'SD Negeri 01 Nusantara',
  kabupatenKota: 'Kabupaten Tangerang',
  tahunAjaran: '2026/2027',
  jenjang: 'SD / MI',
  fase: 'Fase C',
  kelas: 'Kelas VI (Enam)',
  mataPelajaran: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
  namaGuru: 'Guru Kelas VI, S.Pd.',
  nipGuru: '19880512 201503 1 004',
  namaKepalaSekolah: 'Kepala Sekolah, M.Pd.',
  nipKepalaSekolah: '19750817 200012 1 002',
  tanggalDokumen: 'Juli 2026',
  materiSem1: '1. Bagaimana Tubuh Kita Bergerak? (Rangka, Sendi, Otot, Sistem Saraf)\n2. Cerita tentang Indonesia Kita (Kedatangan Bangsa Asing, Perjuangan Kemerdekaan)\n3. Pelesir Keliling Dunia (Enam Benua, Kondisi Geografis Negara)',
  jpSem1: 72,
  materiSem2: '4. Indonesia dan Masyarakat Dunia (Globalisasi, Kerja Sama Internasional, Budaya)\n5. Menjelajahi Bumi dan Antariksa (Rotasi, Revolusi Bumi, Tata Surya)\n6. Gawat! Benarkah Energi di Bumi Akan Habis? (Krisis Energi, Energi Terbarukan)',
  jpSem2: 64,
  fokusKognitif: 'Seimbang & Berjenjang (C2 Memahami hingga C6 Mencipta)',
  pendekatanKktp: 'Kombinasi Rubrik & Interval Nilai',
  judulCover: 'PERANGKAT PEMBELAJARAN\nKURIKULUM MERDEKA',
  logoSekolah: ''
};

const DEFAULT_DATA = {
  tpList: [
    {
      id: 'tp-1',
      kode: 'TP.1.1',
      semester: 'Semester 1',
      lingkupMateri: 'Rangka, Sendi, dan Otot',
      rumusan: 'Mengidentifikasi organ penyusun sistem gerak manusia beserta fungsi masing-masing dalam aktivitas sehari-hari.',
      levelKognitif: 'C2 - Memahami',
      indikator: 'Peserta didik dapat membedakan jenis tulang, sendi, dan otot melalui pengamatan model/gambar.'
    },
    {
      id: 'tp-2',
      kode: 'TP.1.2',
      semester: 'Semester 1',
      lingkupMateri: 'Sistem Saraf dan Kesehatan Rangka',
      rumusan: 'Menganalisis hubungan kerja antara sistem saraf, otot, dan rangka serta cara menjaga kesehatan sistem gerak.',
      levelKognitif: 'C4 - Menganalisis',
      indikator: 'Peserta didik dapat menelaah gangguan pada sistem gerak dan merumuskan pola hidup sehat.'
    },
    {
      id: 'tp-3',
      kode: 'TP.2.1',
      semester: 'Semester 2',
      lingkupMateri: 'Rotasi dan Revolusi Bumi',
      rumusan: 'Mendemonstrasikan peristiwa rotasi dan revolusi Bumi serta dampaknya terhadap kehidupan di Bumi menggunakan alat peraga sederhana.',
      levelKognitif: 'C3 - Mengaplikasikan',
      indikator: 'Peserta didik dapat memeragakan terjadinya siang-malam dan pergantian musim.'
    },
    {
      id: 'tp-4',
      kode: 'TP.2.2',
      semester: 'Semester 2',
      lingkupMateri: 'Krisis Energi dan Energi Terbarukan',
      rumusan: 'Merancang purwarupa atau kampanye hemat energi berbasis sumber energi terbarukan di lingkungan sekolah.',
      levelKognitif: 'C6 - Mencipta',
      indikator: 'Peserta didik menghasilkan karya poster/model pemanfaatan energi alternatif.'
    }
  ],
  atpList: [
    {
      id: 'atp-1',
      urutan: 1,
      semester: 'Semester 1',
      kodeTp: 'TP.1.1',
      rumusanTp: 'Mengidentifikasi organ penyusun sistem gerak manusia beserta fungsi masing-masing dalam aktivitas sehari-hari.',
      jp: 12,
      dimensiProfil: 'Penalaran Kritis, Kemandirian',
      kataKunci: 'Rangka, Sendi, Otot, Alat Gerak Pasif & Aktif'
    },
    {
      id: 'atp-2',
      urutan: 2,
      semester: 'Semester 1',
      kodeTp: 'TP.1.2',
      rumusanTp: 'Menganalisis hubungan kerja antara sistem saraf, otot, dan rangka serta cara menjaga kesehatan sistem gerak.',
      jp: 12,
      dimensiProfil: 'Kesehatan, Penalaran Kritis, Kolaborasi',
      kataKunci: 'Sistem Saraf, Kelainan Tulang, Pola Hidup Sehat'
    },
    {
      id: 'atp-3',
      urutan: 3,
      semester: 'Semester 2',
      kodeTp: 'TP.2.1',
      rumusanTp: 'Mendemonstrasikan peristiwa rotasi dan revolusi Bumi serta dampaknya terhadap kehidupan di Bumi menggunakan alat peraga sederhana.',
      jp: 16,
      dimensiProfil: 'Penalaran Kritis, Kreativitas, Komunikasi',
      kataKunci: 'Rotasi Bumi, Revolusi Bumi, Gerhana, Zona Waktu'
    },
    {
      id: 'atp-4',
      urutan: 4,
      semester: 'Semester 2',
      kodeTp: 'TP.2.2',
      rumusanTp: 'Merancang purwarupa atau kampanye hemat energi berbasis sumber energi terbarukan di lingkungan sekolah.',
      jp: 16,
      dimensiProfil: 'Kreativitas, Kewargaan, Kolaborasi',
      kataKunci: 'Energi Fosil, Energi Terbarukan, Konservasi Energi'
    }
  ],
  protaList: [
    {
      id: 'prota-1',
      semester: 'Semester 1',
      kodeTp: 'TP.1.1',
      rumusanTp: 'Mengidentifikasi organ penyusun sistem gerak manusia beserta fungsi masing-masing dalam aktivitas sehari-hari.',
      jp: 12,
      bulanPelaksanaan: 'Juli - Agustus',
      mingguKe: 'Jul (M3-M4), Agu (M1)',
      isManual: false
    },
    {
      id: 'prota-2',
      semester: 'Semester 1',
      kodeTp: 'TP.1.2',
      rumusanTp: 'Menganalisis hubungan kerja antara sistem saraf, otot, dan rangka serta cara menjaga kesehatan sistem gerak.',
      jp: 12,
      bulanPelaksanaan: 'Agustus',
      mingguKe: 'Agu (M2-M4)',
      isManual: false
    },
    {
      id: 'prota-3',
      semester: 'Semester 2',
      kodeTp: 'TP.2.1',
      rumusanTp: 'Mendemonstrasikan peristiwa rotasi dan revolusi Bumi serta dampaknya terhadap kehidupan di Bumi menggunakan alat peraga sederhana.',
      jp: 16,
      bulanPelaksanaan: 'Februari - Maret',
      mingguKe: 'Feb (M1-M4)',
      isManual: false
    },
    {
      id: 'prota-4',
      semester: 'Semester 2',
      kodeTp: 'TP.2.2',
      rumusanTp: 'Merancang purwarupa atau kampanye hemat energi berbasis sumber energi terbarukan di lingkungan sekolah.',
      jp: 16,
      bulanPelaksanaan: 'April - Mei',
      mingguKe: 'Apr (M1-M4)',
      isManual: false
    }
  ],
  kktpList: [
    {
      id: 'kktp-1',
      kodeTp: 'TP.1.1',
      rumusanTp: 'Mengidentifikasi organ penyusun sistem gerak manusia beserta fungsi masing-masing dalam aktivitas sehari-hari.',
      baruBerkembang: 'Belum mampu menyebutkan bagian rangka dan sendi dengan tepat tanpa bimbingan penuh.',
      layak: 'Mampu menyebutkan sebagian organ penyusun sistem gerak namun fungsi sendi/otot masih tertukar.',
      cakap: 'Mampu mengidentifikasi seluruh organ utama sistem gerak (rangka, sendi, otot) beserta fungsinya secara tepat.',
      mahir: 'Mampu mengidentifikasi seluruh organ sistem gerak secara rinci dan menjelaskan keterkaitannya pada contoh gerakan kompleks.',
      intervalTuntas: '66% - 100% (Minimal Cakap)'
    },
    {
      id: 'kktp-2',
      kodeTp: 'TP.1.2',
      rumusanTp: 'Menganalisis hubungan kerja antara sistem saraf, otot, dan rangka serta cara menjaga kesehatan sistem gerak.',
      baruBerkembang: 'Hanya menyebutkan contoh penyakit tulang tanpa menjelaskan hubungan kerja saraf dan otot.',
      layak: 'Mampu menjelaskan hubungan sederhana otot dan tulang, namun belum menganalisis peran sistem saraf.',
      cakap: 'Mampu menganalisis alur koordinasi saraf-otot-rangka dan memberi solusi pencegahan gangguan gerak.',
      mahir: 'Mampu menganalisis studi kasus gangguan sistem gerak secara mendalam dan menyusun rencana kebiasaan sehat.',
      intervalTuntas: '66% - 100% (Minimal Cakap)'
    }
  ],
  rpmData: {
    selectedTpId: 'tp-1',
    jumlahPertemuan: '2 Pertemuan (4 JP x 30 Menit)',
    modelPembelajaran: 'Discovery Learning & Pembelajaran Mendalam (Deep Learning)',
    kesiapanMurid: 'Peserta didik telah mengenal anggota tubuh bagian luar dan aktivitas gerak dasar dalam kehidupan sehari-hari, namun memerlukan penguatan konseptual mengenai struktur rangka dalam, jenis sendi, dan mekanisme kerja otot.',
    dimensiLulusan: ['Penalaran Kritis', 'Kolaborasi', 'Kesehatan', 'Komunikasi'],
    praktikPedagogis: 'Eksplorasi model rangka manusia, simulasi gerak sendi berpasangan, diskusi kelompok berbasis LKPD, dan presentasi galeri.',
    kemitraan: 'Kolaborasi antar peserta didik dalam kelompok heterogen serta keterlibatan orang tua dalam pemantauan postur duduk/belajar di rumah.',
    lingkunganBelajar: 'Ruang kelas yang ditata fleksibel untuk kerja kelompok dan area peragaan gerak tubuh.',
    pemanfaatanDigital: 'Penayangan video animasi 3D mekanisme sendi dan otot melalui proyektor kelas serta kuis interaktif singkat.',
    pertemuan: [
      {
        nomor: 1,
        fokus: 'Mengidentifikasi Struktur Rangka dan Jenis-Jenis Sendi (2 JP)',
        awal: '1. Guru membuka kelas dengan salam, doa, dan mengecek kehadiran (Berkesadaran).\n2. Ice breaking "Tepuk Gerak & Fokus" untuk membangun kesiapan belajar (Menggembirakan).\n3. Pertanyaan pemantik: "Mengapa lengan kita bisa menekuk di siku, tetapi tidak bisa menekuk di tengah lengan atas?" (Bermakna).',
        memahami: '1. Peserta didik mengamati gambar/model kerangka manusia dan video singkat sistem gerak.\n2. Guru memfasilitasi diskusi terbimbing mengenai pembagian rangka (tengkorak, badan, anggota gerak) serta macam-macam sendi (engsel, peluru, putar, pelana, geser).',
        mengaplikasi: '1. Dalam kelompok, peserta didik melakukan praktik langsung memperagakan gerakan tubuh (menoleh, memutar lengan, menekuk lutut) dan mencatat jenis sendi yang bekerja pada LKPD.\n2. Kelompok menyusun kartu pasangan antara gambar sendi, arah gerak, dan contoh aktivitas.',
        merefleksi: '1. Perwakilan kelompok mempresentasikan hasil temuan dan mendapat umpan balik konstruktif.\n2. Peserta didik menuliskan satu hal baru yang dipahami tentang pentingnya sendi pada sticky note refleksi.',
        penutup: '1. Guru bersama peserta didik menyimpulkan konsep rangka dan sendi.\n2. Guru menyampaikan informasi kegiatan pertemuan berikutnya dan menutup dengan doa.'
      },
      {
        nomor: 2,
        fokus: 'Menjelaskan Fungsi Otot dan Cara Menjaga Kesehatan Sistem Gerak (2 JP)',
        awal: '1. Guru menyapa peserta didik dan mengajak melakukan peregangan ringan selama 1 menit (Berkesadaran & Menggembirakan).\n2. Mengaitkan materi sebelumnya dengan pertanyaan: "Apakah tulang bisa bergerak sendiri tanpa bantuan bagian tubuh lain?" (Bermakna).',
        memahami: '1. Peserta didik mengamati demonstrasi kontraksi dan relaksasi otot lengan atas (bisep dan trisep).\n2. Mempelajari tiga jenis otot (otot lurik, otot polos, otot jantung) serta kebiasaan yang memengaruhi kesehatan tulang.',
        mengaplikasi: '1. Peserta didik melakukan simulasi sederhana kerja otot bisep-trisep menggunakan bahan karton dan karet gelang.\n2. Kelompok menganalisis ilustrasi posisi duduk yang benar vs salah saat membaca/menulis.',
        merefleksi: '1. Peserta didik mengevaluasi kebiasaan duduk dan membawa tas sekolah mereka sendiri.\n2. Menyusun komitmen pribadi menjaga kesehatan rangka dan otot.',
        penutup: '1. Asesmen formatif singkat (exit ticket 3 pertanyaan).\n2. Apresiasi atas keaktifan belajar dan doa penutup.'
      }
    ],
    asesmenAwal: 'Tanya jawab lisan pemantik dan pemetaan pengetahuan awal tentang bagian tubuh yang membantu manusia bergerak.',
    asesmenProses: 'Observasi keaktifan diskusi kelompok, ketepatan peragaan sendi, dan penilaian kinerja pengisian LKPD.',
    asesmenAkhir: 'Tes tertulis uraian singkat dan unjuk kerja identifikasi organ sistem gerak pada diagram tubuh.'
  },
  lkpdData: {
    judulLkpd: 'LKPD Eksplorasi: Rahasia di Balik Gerak Tubuh Kita',
    petunjukBelajar: '1. Berdoalah sebelum memulai kegiatan bersama kelompokmu.\n2. Bacalah setiap langkah kerja pada LKPD ini dengan cermat.\n3. Lakukan pengamatan dan peragaan gerak secara bergantian dengan tertib.\n4. Diskusikan hasil pengamatan dan tuliskan kesimpulan dengan bahasa yang jelas.',
    pemantik: 'Pernahkah kamu memperhatikan bagaimana pemain bulu tangkis melompat, mengayunkan raket, dan menekuk lutut dalam hitungan detik? Semua gerakan lincah itu terjadi berkat kerja sama yang kompak antara rangka, sendi, dan otot!',
    langkahKegiatan: [
      'Amati diagram rangka manusia yang dibagikan guru dan beri label pada 3 bagian utama rangka.',
      'Lakukan 4 gerakan berikut secara berpasangan: (a) menggelengkan kepala, (b) memutar lengan di bahu, (c) menekuk siku, (d) menggerakkan ibu jari.',
      'Catat arah gerakan yang terjadi dan tentukan jenis sendi yang berperan pada tabel pengamatan.',
      'Raba bagian lengan atas saat lengan ditekuk dan diluruskan, lalu bandingkan perubahan bentuk otot bisep.'
    ],
    tabelPengamatan: [
      { aktivitas: 'Memutar lengan penuh di bagian bahu', bagianTubuh: 'Bahu (Tulang lengan atas & gelang bahu)', jenisSendi: 'Sendi Peluru', arahGerak: 'Ke segala arah' },
      { aktivitas: 'Menekuk dan meluruskan siku', bagianTubuh: 'Siku (Tulang lengan atas & hasta/pengumpil)', jenisSendi: 'Sendi Engsel', arahGerak: 'Satu arah' },
      { aktivitas: 'Memutar kepala ke kiri dan kanan', bagianTubuh: 'Leher (Tulang tengkorak & tulang atlas)', jenisSendi: 'Sendi Putar', arahGerak: 'Gerakan memutar' }
    ],
    pertanyaanDiskusi: [
      'Mengapa tulang disebut sebagai alat gerak pasif sedangkan otot disebut sebagai alat gerak aktif?',
      'Apa yang akan terjadi apabila tubuh manusia tidak memiliki sendi pada bagian lutut dan siku?',
      'Tuliskan 3 kebiasaan baik yang harus kamu lakukan di sekolah agar tulang belakang tetap sehat!'
    ]
  },
  soalData: {
    kisiKisi: [
      { no: 1, kodeTp: 'TP.1.1', materi: 'Fungsi Rangka Manusia', indikator: 'Disajikan pernyataan tentang aktivitas tubuh, peserta didik dapat menentukan fungsi utama rangka dengan tepat.', level: 'C2 - Memahami', bentuk: 'Pilihan Ganda' },
      { no: 2, kodeTp: 'TP.1.1', materi: 'Jenis-Jenis Sendi', indikator: 'Disajikan ilustrasi gerakan menekuk lutut/siku, peserta didik dapat mengidentifikasi jenis sendi yang bekerja.', level: 'C3 - Mengaplikasikan', bentuk: 'Pilihan Ganda' },
      { no: 3, kodeTp: 'TP.1.2', materi: 'Mekanisme Kerja Otot', indikator: 'Peserta didik dapat menganalisis kondisi otot bisep dan trisep saat lengan bawah diangkat.', level: 'C4 - Menganalisis', bentuk: 'Pilihan Ganda' },
      { no: 4, kodeTp: 'TP.1.1', materi: 'Jenis Otot Manusia', indikator: 'Peserta didik dapat menyebutkan jenis otot yang bekerja di luar kesadaran pada organ pencernaan.', level: 'C1 - Mengingat', bentuk: 'Isian Singkat' },
      { no: 5, kodeTp: 'TP.1.2', materi: 'Kesehatan Sistem Gerak', indikator: 'Peserta didik dapat menguraikan dampak kebiasaan duduk membungkuk dan cara pencegahannya.', level: 'C4 - Menganalisis', bentuk: 'Uraian' }
    ],
    pilihanGanda: [
      {
        no: 1,
        pertanyaan: 'Rangka manusia memiliki beberapa fungsi penting bagi tubuh. Berikut ini yang merupakan fungsi utama rangka adalah ....',
        opsiA: 'Memompa darah ke seluruh jaringan tubuh',
        opsiB: 'Memberi bentuk tubuh dan melindungi organ dalam yang lunak',
        opsiC: 'Mencerna makanan secara kimiawi di dalam perut',
        opsiD: 'Menghasilkan impuls saraf untuk menggerakkan mata',
        kunci: 'B'
      },
      {
        no: 2,
        pertanyaan: 'Saat Beni menendang bola ke arah gawang, bagian lututnya dapat ditekuk dan diluruskan ke satu arah. Jenis sendi yang berperan pada lutut Beni adalah ....',
        opsiA: 'Sendi peluru',
        opsiB: 'Sendi putar',
        opsiC: 'Sendi engsel',
        opsiD: 'Sendi pelana',
        kunci: 'C'
      },
      {
        no: 3,
        pertanyaan: 'Perhatikan gerakan saat seseorang mengangkat barbel dengan menekuk lengan bawah ke atas. Kondisi otot lengan atas yang benar saat gerakan tersebut terjadi adalah ....',
        opsiA: 'Otot bisep berkontraksi (memendek) dan otot trisep berelaksasi (memanjang)',
        opsiB: 'Otot bisep berelaksasi (memanjang) dan otot trisep berkontraksi (memendek)',
        opsiC: 'Otot bisep dan otot trisep sama-sama berelaksasi',
        opsiD: 'Otot bisep dan otot trisep sama-sama memanjang',
        kunci: 'A'
      }
    ],
    isianSingkat: [
      { no: 4, pertanyaan: 'Jenis otot yang menyusun dinding lambung dan usus serta bekerja secara tidak sadar disebut otot ....', kunci: 'Polos' }
    ],
    uraian: [
      {
        no: 5,
        pertanyaan: 'Siti sering belajar sambil membungkukkan punggungnya di meja yang terlalu rendah. Jelaskan kelainan tulang belakang yang dapat dialami Siti dan tuliskan dua cara mencegahnya!',
        pedoman: 'Kelainan yang dapat terjadi adalah kifosis (tulang belakang melengkung ke belakang). Cara mencegah: (1) duduk dengan posisi punggung tegak bersandar nyaman, (2) menyesuaikan tinggi meja dan kursi belajar serta rutin berolahraga. (Skor maksimal: 4)'
      }
    ]
  },
  materiData: {
    ringkasanMateri: [
      {
        judul: '1. Rangka Manusia sebagai Alat Gerak Pasif',
        konten: 'Rangka manusia tersusun atas ratusan tulang yang saling berhubungan. Rangka disebut alat gerak pasif karena tulang tidak dapat bergerak sendiri tanpa tarikan otot. Secara garis besar, rangka dibagi menjadi tiga kelompok: rangka kepala (tengkorak) yang melindungi otak, rangka badan (tulang belakang, tulang rusuk, tulang dada, gelang bahu, dan gelang panggul) yang melindungi jantung dan paru-paru, serta rangka anggota gerak (tangan dan kaki).'
      },
      {
        judul: '2. Sendi sebagai Penghubung Antartulang',
        konten: 'Sendi adalah tempat bertemunya dua tulang atau lebih sehingga rangka dapat digerakkan dengan luwes. Berdasarkan arah geraknya, sendi gerak dibagi menjadi sendi engsel (satu arah, contoh: siku dan lutut), sendi peluru (segala arah, contoh: bahu dan panggul), sendi putar (gerakan memutar, contoh: tulang leher), sendi pelana (dua arah, contoh: pangkal ibu jari), dan sendi geser (pergeseran antar tulang, contoh: pergelangan tangan).'
      },
      {
        judul: '3. Otot dan Sistem Saraf sebagai Pengendali Gerak',
        konten: 'Otot merupakan alat gerak aktif yang mampu berkontraksi (memendek dan menegang) serta berelaksasi (memanjang dan mengendur). Manusia memiliki tiga jenis otot: otot lurik yang melekat pada rangka dan bekerja sadar, otot polos pada organ dalam yang bekerja tak sadar, serta otot jantung yang bekerja terus-menerus memompa darah. Seluruh perintah gerakan dikoordinasikan oleh sistem saraf pusat (otak dan sumsum tulang belakang).'
      }
    ],
    glosarium: [
      { istilah: 'Alat Gerak Aktif', definisi: 'Organ tubuh yang memiliki kemampuan berkontraksi untuk menggerakkan tulang, yaitu otot.' },
      { istilah: 'Alat Gerak Pasif', definisi: 'Organ penyusun rangka (tulang) yang hanya dapat bergerak apabila digerakkan oleh otot.' },
      { istilah: 'Kifosis', definisi: 'Kelainan kelengkungan tulang belakang bagian atas yang terlalu membungkuk ke belakang.' },
      { istilah: 'Kontraksi Otot', definisi: 'Keadaan saat otot menegang, memendek, dan membesar sehingga menarik tulang yang dilekatinya.' },
      { istilah: 'Sendi Engsel', definisi: 'Persendian yang memungkinkan terjadinya gerakan ke satu arah saja, seperti engsel pintu.' }
    ],
    daftarPustaka: [
      'Fitri, Amalia, dkk. (2022). Ilmu Pengetahuan Alam dan Sosial untuk SD/MI Kelas VI. Jakarta: Pusat Perbukuan, Badan Standar, Kurikulum, dan Asesmen Pendidikan, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.',
      'Fitri, Amalia, dkk. (2022). Buku Panduan Guru Ilmu Pengetahuan Alam dan Sosial untuk SD/MI Kelas VI. Jakarta: Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi.',
      'Kementerian Pendidikan Dasar dan Menengah. (2025). Panduan Pembelajaran dan Asesmen Pendidikan Anak Usia Dini, Pendidikan Dasar, dan Pendidikan Menengah. Jakarta: Kemendikdasmen.'
    ]
  }
};

function cleanAndParseJSON(rawText) {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/i, '').replace(/```\s*$/, '');
  }
  return JSON.parse(cleaned);
}

export default function SiPerangkatApp() {
  const [activeTab, setActiveTab] = useState('tp');
  const [identitas, setIdentitas] = useState(DEFAULT_IDENTITAS);
  const [data, setData] = useState(DEFAULT_DATA);
  const [apiKey, setApiKey] = useState('');
  const [modelName, setModelName] = useState('gemini-2.5-flash');
  const [showApiModal, setShowApiModal] = useState(false);
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [showIdentitasPanel, setShowIdentitasPanel] = useState(true);
  const [showKkoHelper, setShowKkoHelper] = useState(false);
  const [showKunciJawaban, setShowKunciJawaban] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingTarget, setGeneratingTarget] = useState('');
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [lastSaved, setLastSaved] = useState('');
  const [printMode, setPrintMode] = useState('document'); // 'document' | 'cover'

  // Manual Prota TP input state
  const [manualProta, setManualProta] = useState({
    semester: 'Semester 1',
    kodeTp: '',
    rumusanTp: '',
    jp: 8,
    bulanPelaksanaan: 'September',
    mingguKe: 'Sep (M1-M2)'
  });

  // Manual TP input state
  const [manualTp, setManualTp] = useState({
    semester: 'Semester 1',
    kode: '',
    lingkupMateri: '',
    rumusan: '',
    levelKognitif: 'C3 - Mengaplikasikan',
    indikator: ''
  });

  const fileInputRef = useRef(null);

  // Load saved state on mount
  useEffect(() => {
    try {
      const savedKey = localStorage.getItem(API_KEY_STORAGE);
      if (savedKey) setApiKey(savedKey);

      const savedModel = localStorage.getItem(MODEL_STORAGE);
      if (savedModel) setModelName(savedModel);

      const savedState = localStorage.getItem(STORAGE_KEY);
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed.identitas) setIdentitas((prev) => ({ ...prev, ...parsed.identitas }));
        if (parsed.data) setData((prev) => ({ ...prev, ...parsed.data }));
        setLastSaved('Tersimpan otomatis dari sesi sebelumnya');
      }
    } catch (err) {
      console.error('Gagal memuat data tersimpan:', err);
    }
  }, []);

  // Auto-save state whenever identitas or data changes
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ identitas, data }));
        const now = new Date();
        const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLastSaved(`Tersimpan otomatis pukul ${timeStr}`);
      } catch (err) {
        console.error('Gagal menyimpan otomatis:', err);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [identitas, data]);

  const notify = (type, text) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage({ type: '', text: '' });
    }, 5000);
  };

  const handleSaveApiKey = (newKey, newModel) => {
    const trimmed = newKey.trim();
    setApiKey(trimmed);
    setModelName(newModel);
    localStorage.setItem(API_KEY_STORAGE, trimmed);
    localStorage.setItem(MODEL_STORAGE, newModel);
    setShowApiModal(false);
    notify('success', 'Pengaturan API Key mandiri berhasil disimpan di browser Anda.');
  };

  // Upload & auto-compress logo to keep localStorage lightweight (< 100 KB)
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024 * 5) {
      notify('error', 'Ukuran file gambar maksimal 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/png', 0.85);
          setIdentitas((prev) => ({ ...prev, logoSekolah: compressedDataUrl }));
          notify('success', 'Logo sekolah berhasil diunggah, dioptimalkan, dan tersimpan otomatis.');
        } else {
          setIdentitas((prev) => ({ ...prev, logoSekolah: reader.result }));
          notify('success', 'Logo sekolah berhasil diunggah dan tersimpan otomatis.');
        }
      };
      img.onerror = () => {
        notify('error', 'Gagal memproses gambar logo. Gunakan format PNG atau JPG.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleIdentitasChange = (field, value) => {
    setIdentitas((prev) => ({ ...prev, [field]: value }));
  };

  const totalJpTahunan = (Number(identitas.jpSem1) || 0) + (Number(identitas.jpSem2) || 0);

  // Call Gemini API with user's personal API Key
  const callGeminiJSON = async (promptText) => {
    if (!apiKey) {
      setShowApiModal(true);
      throw new Error('Silakan masukkan Gemini API Key Anda terlebih dahulu pada menu Pengaturan API Key.');
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const msg = errBody?.error?.message || `HTTP Error ${response.status}`;
      throw new Error(`Gagal terhubung ke Gemini API: ${msg}`);
    }

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Respons AI kosong. Silakan coba lagi.');
    }
    return cleanAndParseJSON(rawText);
  };

  // Generate handlers per module
  const generateTP = async () => {
    setIsGenerating(true);
    setGeneratingTarget('tp');
    try {
      const prompt = `Anda adalah ahli kurikulum dan guru kelas profesional sesuai standar Kurikulum Merdeka & Kemendikdasmen Indonesia.
Susun daftar Tujuan Pembelajaran (TP) yang komprehensif untuk:
- Jenjang/Fase/Kelas: ${identitas.jenjang} / ${identitas.fase} / ${identitas.kelas}
- Mata Pelajaran: ${identitas.mataPelajaran}
- Ruang Lingkup Materi Semester 1 (${identitas.jpSem1} JP):
${identitas.materiSem1}
- Ruang Lingkup Materi Semester 2 (${identitas.jpSem2} JP):
${identitas.materiSem2}
- Fokus Level Kognitif: ${identitas.fokusKognitif}

ATURAN WAJIB:
1. Setiap kalimat "rumusan" TP HARUS DIAWALI LANGSUNG DENGAN KATA KERJA OPERASIONAL (KKO) yang terukur (contoh: "Mengidentifikasi...", "Menganalisis...", "Menerapkan...", "Merancang..."). JANGAN diawali kata "Peserta didik mampu..." atau "Siswa dapat...".
2. Variasikan level kognitif KKO secara berjenjang (C2, C3, C4, C5, C6) sesuai karakteristik materi.
3. Pisahkan secara jelas antara Semester 1 dan Semester 2 (minimal 3-4 TP per semester).

Kembalikan HANYA JSON valid dengan struktur:
{
  "tpList": [
    {
      "id": "tp-1",
      "kode": "TP.1.1",
      "semester": "Semester 1",
      "lingkupMateri": "Nama topik",
      "rumusan": "KKO + konten + konteks...",
      "levelKognitif": "C3 - Mengaplikasikan",
      "indikator": "Indikator ketercapaian operasional"
    }
  ]
}`;
      const parsed = await callGeminiJSON(prompt);
      if (Array.isArray(parsed.tpList) && parsed.tpList.length > 0) {
        setData((prev) => ({
          ...prev,
          tpList: parsed.tpList.map((item, idx) => ({
            ...item,
            id: item.id || `tp-${Date.now()}-${idx}`
          }))
        }));
        notify('success', `Berhasil menyusun ${parsed.tpList.length} Tujuan Pembelajaran (TP) bervariasi KKO untuk Semester 1 & 2.`);
      }
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  const generateATP = async () => {
    setIsGenerating(true);
    setGeneratingTarget('atp');
    try {
      const prompt = `Susun Alur Tujuan Pembelajaran (ATP) yang logis dari konkret ke abstrak / sederhana ke kompleks berdasarkan daftar TP berikut:
Mapel: ${identitas.mataPelajaran} (${identitas.fase} - ${identitas.kelas})
Total JP Semester 1: ${identitas.jpSem1} JP | Total JP Semester 2: ${identitas.jpSem2} JP
Daftar TP:
${JSON.stringify(data.tpList, null, 2)}

Pastikan jumlah total JP di ATP mendekati alokasi JP Semester 1 (${identitas.jpSem1} JP) dan Semester 2 (${identitas.jpSem2} JP), serta sertakan 8 Dimensi Profil Lulusan (Keimanan & Ketakwaan, Kewargaan, Penalaran Kritis, Kreativitas, Kolaborasi, Kemandirian, Kesehatan, Komunikasi).
Kembalikan HANYA JSON valid:
{
  "atpList": [
    {
      "id": "atp-1",
      "urutan": 1,
      "semester": "Semester 1",
      "kodeTp": "TP.1.1",
      "rumusanTp": "...",
      "jp": 16,
      "dimensiProfil": "Penalaran Kritis, Kolaborasi",
      "kataKunci": "Kata kunci materi"
    }
  ]
}`;
      const parsed = await callGeminiJSON(prompt);
      if (Array.isArray(parsed.atpList)) {
        setData((prev) => ({
          ...prev,
          atpList: parsed.atpList.map((item, idx) => ({ ...item, id: item.id || `atp-${idx + 1}` }))
        }));
        notify('success', 'Alur Tujuan Pembelajaran (ATP) Semester 1 & 2 berhasil disusun.');
      }
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  const generateProta = async () => {
    setIsGenerating(true);
    setGeneratingTarget('prota');
    try {
      const prompt = `Susun Program Tahunan (Prota) dan distribusi Program Semester (Promes) untuk:
Mapel: ${identitas.mataPelajaran} (${identitas.kelas}, Tahun Ajaran ${identitas.tahunAjaran})
JP Semester 1: ${identitas.jpSem1} JP (Bulan Juli - Desember)
JP Semester 2: ${identitas.jpSem2} JP (Bulan Januari - Juni)
Referensi ATP/TP:
${JSON.stringify(data.atpList.length ? data.atpList : data.tpList, null, 2)}

Kembalikan HANYA JSON valid:
{
  "protaList": [
    {
      "id": "prota-1",
      "semester": "Semester 1",
      "kodeTp": "TP.1.1",
      "rumusanTp": "...",
      "jp": 18,
      "bulanPelaksanaan": "Juli - Agustus",
      "mingguKe": "Jul (M3-M4), Agu (M1-M2)",
      "isManual": false
    }
  ]
}`;
      const parsed = await callGeminiJSON(prompt);
      if (Array.isArray(parsed.protaList)) {
        const manualRows = data.protaList.filter((r) => r.isManual);
        const generatedRows = parsed.protaList.map((r, i) => ({
          ...r,
          id: `prota-${Date.now()}-${i}`,
          isManual: false
        }));
        setData((prev) => ({
          ...prev,
          protaList: [...generatedRows, ...manualRows]
        }));
        notify('success', 'Prota & Promes berhasil diperbarui (input TP manual tetap dipertahankan).');
      }
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  const generateKKTP = async () => {
    setIsGenerating(true);
    setGeneratingTarget('kktp');
    try {
      const prompt = `Susun Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) menggunakan pendekatan "${identitas.pendekatanKktp}" untuk seluruh TP berikut:
Mapel: ${identitas.mataPelajaran} (${identitas.kelas})
Daftar TP:
${JSON.stringify(data.tpList, null, 2)}

Buat rubrik 4 tingkat ketercapaian (Baru Berkembang, Layak, Cakap, Mahir) serta interval nilai ketuntasan untuk masing-masing TP.
Kembalikan HANYA JSON valid:
{
  "kktpList": [
    {
      "id": "kktp-1",
      "kodeTp": "TP.1.1",
      "rumusanTp": "...",
      "baruBerkembang": "Deskripsi capaian...",
      "layak": "Deskripsi capaian...",
      "cakap": "Deskripsi capaian...",
      "mahir": "Deskripsi capaian...",
      "intervalTuntas": "66% - 100% (Minimal Cakap)"
    }
  ]
}`;
      const parsed = await callGeminiJSON(prompt);
      if (Array.isArray(parsed.kktpList)) {
        setData((prev) => ({
          ...prev,
          kktpList: parsed.kktpList.map((item, i) => ({ ...item, id: `kktp-${i + 1}` }))
        }));
        notify('success', 'KKTP terintegrasi berhasil disusun untuk seluruh TP.');
      }
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  const generateRPM = async () => {
    setIsGenerating(true);
    setGeneratingTarget('rpm');
    try {
      const allTpOptions = [
        ...data.tpList,
        ...data.protaList
          .filter((p) => p.isManual)
          .map((p) => ({ id: p.id, kode: p.kodeTp, semester: p.semester, lingkupMateri: 'TP Manual Prota', rumusan: p.rumusanTp }))
      ];
      const chosenTp = allTpOptions.find((t) => t.id === data.rpmData.selectedTpId) || allTpOptions[0];

      const prompt = `Susun Rencana Pembelajaran Mendalam (RPM / Modul Ajar) sesuai panduan Kemendikdasmen dengan prinsip Berkesadaran (Mindful), Bermakna (Meaningful), dan Menggembirakan (Joyful).
Identitas:
- Satuan Pendidikan: ${identitas.namaSekolah}
- Mata Pelajaran: ${identitas.mataPelajaran}
- Fase / Kelas: ${identitas.fase} / ${identitas.kelas}
- Alokasi Waktu: ${data.rpmData.jumlahPertemuan}
- Tujuan Pembelajaran (TP): [${chosenTp?.kode}] ${chosenTp?.rumusan}

WAJIB memuat 3 tahapan pengalaman belajar pada kegiatan inti setiap pertemuan: Memahami, Mengaplikasi, dan Merefleksi.
Kembalikan HANYA JSON valid:
{
  "modelPembelajaran": "Nama model pembelajaran",
  "kesiapanMurid": "Analisis kesiapan peserta didik",
  "dimensiLulusan": ["Penalaran Kritis", "Kolaborasi", "Kreativitas", "Komunikasi"],
  "praktikPedagogis": "Strategi dan metode...",
  "kemitraan": "Kemitraan belajar...",
  "lingkunganBelajar": "Pengaturan lingkungan belajar...",
  "pemanfaatanDigital": "Integrasi media digital...",
  "pertemuan": [
    {
      "nomor": 1,
      "fokus": "Subtopik Pertemuan 1",
      "awal": "Langkah kegiatan awal (Berkesadaran & Menggembirakan)...",
      "memahami": "Langkah tahap Memahami...",
      "mengaplikasi": "Langkah tahap Mengaplikasi...",
      "merefleksi": "Langkah tahap Merefleksi...",
      "penutup": "Langkah penutup..."
    },
    {
      "nomor": 2,
      "fokus": "Subtopik Pertemuan 2",
      "awal": "...",
      "memahami": "...",
      "mengaplikasi": "...",
      "merefleksi": "...",
      "penutup": "..."
    }
  ],
  "asesmenAwal": "Teknik dan instrumen asesmen awal",
  "asesmenProses": "Teknik dan instrumen asesmen proses",
  "asesmenAkhir": "Teknik dan instrumen asesmen sumatif"
}`;
      const parsed = await callGeminiJSON(prompt);
      setData((prev) => ({
        ...prev,
        rpmData: {
          ...prev.rpmData,
          ...parsed,
          selectedTpId: chosenTp?.id || prev.rpmData.selectedTpId
        }
      }));
      notify('success', 'Rencana Pembelajaran Mendalam (RPM / Modul Ajar) berhasil disusun.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  const generateLKPD = async () => {
    setIsGenerating(true);
    setGeneratingTarget('lkpd');
    try {
      const allTpOptions = [
        ...data.tpList,
        ...data.protaList
          .filter((p) => p.isManual)
          .map((p) => ({ id: p.id, kode: p.kodeTp, semester: p.semester, lingkupMateri: 'TP Manual Prota', rumusan: p.rumusanTp }))
      ];
      const chosenTp = allTpOptions.find((t) => t.id === data.rpmData.selectedTpId) || allTpOptions[0];

      const prompt = `Susun Lembar Kerja Peserta Didik (LKPD) aktif, kontekstual, dan siap cetak untuk:
Mapel: ${identitas.mataPelajaran} (${identitas.kelas})
Tujuan Pembelajaran: [${chosenTp?.kode}] ${chosenTp?.rumusan}

Kembalikan HANYA JSON valid:
{
  "judulLkpd": "Judul LKPD menarik",
  "petunjukBelajar": "Langkah petunjuk pengerjaan untuk siswa...",
  "pemantik": "Studi kasus / fenomena nyata pemantik rasa ingin tahu...",
  "langkahKegiatan": ["Langkah 1...", "Langkah 2...", "Langkah 3...", "Langkah 4..."],
  "tabelPengamatan": [
    { "aktivitas": "...", "bagianTubuh": "...", "jenisSendi": "...", "arahGerak": "..." }
  ],
  "pertanyaanDiskusi": ["Pertanyaan analisis 1...", "Pertanyaan analisis 2...", "Pertanyaan refleksi 3..."]
}`;
      const parsed = await callGeminiJSON(prompt);
      setData((prev) => ({
        ...prev,
        lkpdData: { ...prev.lkpdData, ...parsed }
      }));
      notify('success', 'LKPD siap cetak berhasil disusun selaras dengan TP terpilih.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  const generateSoal = async () => {
    setIsGenerating(true);
    setGeneratingTarget('soal');
    try {
      const prompt = `Susun Bank Soal Sumatif dan Kisi-Kisi Otomatis untuk:
Mapel: ${identitas.mataPelajaran} (${identitas.fase} / ${identitas.kelas})
Referensi TP:
${JSON.stringify(data.tpList, null, 2)}

Buat:
- 5 soal Pilihan Ganda (opsiA, opsiB, opsiC, opsiD, kunci) dengan variasi C1-C4
- 3 soal Isian Singkat
- 2 soal Uraian HOTS (C4-C5) beserta pedoman penskoran
- Kisi-kisi lengkap untuk semua 10 soal tersebut.

Kembalikan HANYA JSON valid:
{
  "kisiKisi": [
    { "no": 1, "kodeTp": "TP.1.1", "materi": "...", "indikator": "...", "level": "C2 - Memahami", "bentuk": "Pilihan Ganda" }
  ],
  "pilihanGanda": [
    { "no": 1, "pertanyaan": "...", "opsiA": "...", "opsiB": "...", "opsiC": "...", "opsiD": "...", "kunci": "A" }
  ],
  "isianSingkat": [
    { "no": 6, "pertanyaan": "...", "kunci": "..." }
  ],
  "uraian": [
    { "no": 9, "pertanyaan": "...", "pedoman": "..." }
  ]
}`;
      const parsed = await callGeminiJSON(prompt);
      setData((prev) => ({
        ...prev,
        soalData: { ...prev.soalData, ...parsed }
      }));
      notify('success', 'Kisi-Kisi & Bank Soal Sumatif (10 soal + kunci) berhasil disusun.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  const generateMateri = async () => {
    setIsGenerating(true);
    setGeneratingTarget('materi');
    try {
      const prompt = `Susun Bahan Bacaan / Materi Ajar Guru & Siswa, Glosarium, dan Daftar Pustaka untuk:
Mapel: ${identitas.mataPelajaran} (${identitas.fase} / ${identitas.kelas})
Materi Semester 1: ${identitas.materiSem1}
Materi Semester 2: ${identitas.materiSem2}

Kembalikan HANYA JSON valid:
{
  "ringkasanMateri": [
    { "judul": "Topik 1...", "konten": "Uraian materi komprehensif, runtut, dan edukatif..." }
  ],
  "glosarium": [
    { "istilah": "Istilah kunci", "definisi": "Penjelasan operasional..." }
  ],
  "daftarPustaka": [
    "Penulis. (Tahun). Judul Buku. Kota: Penerbit."
  ]
}`;
      const parsed = await callGeminiJSON(prompt);
      setData((prev) => ({
        ...prev,
        materiData: { ...prev.materiData, ...parsed }
      }));
      notify('success', 'Materi Ajar, Glosarium, dan Daftar Pustaka berhasil disusun.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setIsGenerating(false);
      setGeneratingTarget('');
    }
  };

  // Add manual TP to Tab TP
  const handleAddManualTp = (e) => {
    e.preventDefault();
    if (!manualTp.rumusan.trim()) return;
    const newItem = {
      id: `tp-manual-${Date.now()}`,
      kode: manualTp.kode.trim() || `TP.${manualTp.semester === 'Semester 1' ? '1' : '2'}.${data.tpList.length + 1}`,
      semester: manualTp.semester,
      lingkupMateri: manualTp.lingkupMateri.trim() || 'Materi Tambahan',
      rumusan: manualTp.rumusan.trim(),
      levelKognitif: manualTp.levelKognitif,
      indikator: manualTp.indikator.trim() || 'Peserta didik menunjukkan ketercapaian sesuai kriteria.'
    };
    setData((prev) => ({ ...prev, tpList: [...prev.tpList, newItem] }));
    setManualTp({
      semester: 'Semester 1',
      kode: '',
      lingkupMateri: '',
      rumusan: '',
      levelKognitif: 'C3 - Mengaplikasikan',
      indikator: ''
    });
    notify('success', 'TP baru berhasil ditambahkan ke daftar Tujuan Pembelajaran.');
  };

  // Add manual TP directly in Prota
  const handleAddManualProta = (e) => {
    e.preventDefault();
    if (!manualProta.rumusanTp.trim()) return;
    const newProtaRow = {
      id: `prota-manual-${Date.now()}`,
      semester: manualProta.semester,
      kodeTp: manualProta.kodeTp.trim() || `TP.${manualProta.semester === 'Semester 1' ? '1' : '2'}.M${data.protaList.length + 1}`,
      rumusanTp: manualProta.rumusanTp.trim(),
      jp: Number(manualProta.jp) || 4,
      bulanPelaksanaan: manualProta.bulanPelaksanaan.trim() || 'Oktober',
      mingguKe: manualProta.mingguKe.trim() || 'M1-M2',
      isManual: true
    };
    setData((prev) => ({
      ...prev,
      protaList: [...prev.protaList, newProtaRow]
    }));
    setManualProta({
      semester: 'Semester 1',
      kodeTp: '',
      rumusanTp: '',
      jp: 8,
      bulanPelaksanaan: 'September',
      mingguKe: 'Sep (M1-M2)'
    });
    notify('success', 'Baris TP manual berhasil ditambahkan ke Prota & Promes.');
  };

  // Print Document or Cover A4
  const triggerPrint = (mode) => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Export current printable area to Word (.doc) with clean tables & side-by-side signature block
  const exportToWord = () => {
    const contentEl = document.getElementById('printable-document-area');
    if (!contentEl) return;

    const clone = contentEl.cloneNode(true);
    clone.querySelectorAll('.no-print').forEach((el) => el.remove());

    const sigBlock = clone.querySelector('.signature-grid');
    if (sigBlock) {
      const cols = sigBlock.children;
      const leftHtml = cols[0] ? cols[0].innerHTML : '';
      const rightHtml = cols[1] ? cols[1].innerHTML : '';
      const sigTable = document.createElement('table');
      sigTable.className = 'sig-table';
      sigTable.innerHTML = `
        <tr>
          <td>${leftHtml}</td>
          <td>${rightHtml}</td>
        </tr>
      `;
      sigBlock.replaceWith(sigTable);
    }

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Perangkat Pembelajaran - ${identitas.mataPelajaran}</title>
      <style>
        body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.4; color: #0f172a; }
        table.doc-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        table.doc-table th, table.doc-table td { border: 1px solid #334155; padding: 6px 8px; vertical-align: top; text-align: left; }
        table.doc-table th { background-color: #f1f5f9; font-weight: bold; }
        table.sig-table { width: 100%; border-collapse: collapse; margin-top: 28px; border: none; }
        table.sig-table td { border: none !important; width: 50%; text-align: center; vertical-align: top; padding: 4px 12px; }
        h1, h2, h3, h4 { color: #0f172a; }
      </style>
      </head>
      <body>${clone.innerHTML}</body></html>
    `;
    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Perangkat_${activeTab.toUpperCase()}_${identitas.kelas.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('success', 'Dokumen berhasil diunduh dalam format Microsoft Word (.doc).');
  };

  const handleResetAll = () => {
    if (window.confirm('Kembalikan seluruh data ke contoh awal? Data yang belum dicadangkan akan diganti.')) {
      setIdentitas(DEFAULT_IDENTITAS);
      setData(DEFAULT_DATA);
      localStorage.removeItem(STORAGE_KEY);
      notify('success', 'Data berhasil dikembalikan ke pengaturan awal.');
    }
  };

  const tabs = [
    { id: 'tp', label: '1. TP', fullLabel: 'Tujuan Pembelajaran (TP)', icon: CheckCircle2 },
    { id: 'atp', label: '2. ATP', fullLabel: 'Alur Tujuan Pembelajaran (ATP)', icon: Layers },
    { id: 'prota', label: '3. Prota & Promes', fullLabel: 'Program Tahunan & Semester', icon: Calendar },
    { id: 'kktp', label: '4. KKTP', fullLabel: 'Kriteria Ketercapaian TP', icon: Award },
    { id: 'rpm', label: '5. RPM / Modul Ajar', fullLabel: 'Rencana Pembelajaran Mendalam', icon: BookOpen },
    { id: 'lkpd', label: '6. LKPD', fullLabel: 'Lembar Kerja Peserta Didik', icon: ClipboardList },
    { id: 'soal', label: '7. Bank Soal', fullLabel: 'Bank Soal & Kisi-Kisi Sumatif', icon: HelpCircle },
    { id: 'materi', label: '8. Materi & Pustaka', fullLabel: 'Materi Ajar, Glosarium & Daftar Pustaka', icon: Library }
  ];

  // Combine TP from Tab 1 and manual TP from Prota for RPM/LKPD selector
  const combinedTpOptions = [
    ...data.tpList,
    ...data.protaList
      .filter((p) => p.isManual)
      .map((p) => ({
        id: p.id,
        kode: p.kodeTp,
        semester: p.semester,
        lingkupMateri: 'TP Manual Prota',
        rumusan: p.rumusanTp
      }))
  ];

  const selectedTpForRpm =
    combinedTpOptions.find((t) => t.id === data.rpmData.selectedTpId) || combinedTpOptions[0];

  const renderUniformMetadataTable = (dokumenTitle, semesterInfo = 'Semester 1 & 2 (Ganjil / Genap)') => (
    <div className="mb-6">
      <div className="text-center border-b-2 border-slate-800 pb-3 mb-4">
        <h2 className="text-lg font-bold uppercase tracking-wide text-slate-900">{dokumenTitle}</h2>
        <p className="text-xs font-medium text-slate-600 uppercase mt-0.5">
          KURIKULUM MERDEKA • {identitas.namaSekolah} • TAHUN AJARAN {identitas.tahunAjaran}
        </p>
      </div>
      <table className="doc-table w-full text-xs border-collapse border border-slate-400">
        <tbody>
          <tr>
            <td className="border border-slate-400 bg-slate-100 font-semibold px-3 py-1.5 w-1/5">Satuan Pendidikan</td>
            <td className="border border-slate-400 px-3 py-1.5 w-[30%]">{identitas.namaSekolah}</td>
            <td className="border border-slate-400 bg-slate-100 font-semibold px-3 py-1.5 w-1/5">Fase / Kelas</td>
            <td className="border border-slate-400 px-3 py-1.5 w-[30%]">{identitas.fase} / {identitas.kelas}</td>
          </tr>
          <tr>
            <td className="border border-slate-400 bg-slate-100 font-semibold px-3 py-1.5">Mata Pelajaran</td>
            <td className="border border-slate-400 px-3 py-1.5">{identitas.mataPelajaran}</td>
            <td className="border border-slate-400 bg-slate-100 font-semibold px-3 py-1.5">Semester</td>
            <td className="border border-slate-400 px-3 py-1.5">{semesterInfo}</td>
          </tr>
          <tr>
            <td className="border border-slate-400 bg-slate-100 font-semibold px-3 py-1.5">Guru Penyusun</td>
            <td className="border border-slate-400 px-3 py-1.5">{identitas.namaGuru}</td>
            <td className="border border-slate-400 bg-slate-100 font-semibold px-3 py-1.5">Alokasi Waktu</td>
            <td className="border border-slate-400 px-3 py-1.5">
              Sem 1: {identitas.jpSem1} JP | Sem 2: {identitas.jpSem2} JP (Total {totalJpTahunan} JP)
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  const renderSignatureBlock = () => (
    <div className="signature-grid mt-10 pt-4 grid grid-cols-2 gap-8 text-xs text-slate-800 break-inside-avoid">
      <div className="text-center">
        <p>Mengetahui,</p>
        <p className="font-semibold">Kepala {identitas.namaSekolah}</p>
        <div className="h-16" />
        <p className="font-bold underline">{identitas.namaKepalaSekolah}</p>
        <p>NIP. {identitas.nipKepalaSekolah}</p>
      </div>
      <div className="text-center">
        <p>{identitas.kabupatenKota}, {identitas.tanggalDokumen}</p>
        <p className="font-semibold">Guru Kelas / Mata Pelajaran</p>
        <div className="h-16" />
        <p className="font-bold underline">{identitas.namaGuru}</p>
        <p>NIP. {identitas.nipGuru}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Print Stylesheet */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          ${
            printMode === 'cover'
              ? `#printable-cover-a4, #printable-cover-a4 * { visibility: visible; }
                 #printable-cover-a4 {
                   position: fixed;
                   left: 0;
                   top: 0;
                   width: 210mm;
                   height: 297mm;
                   margin: 0;
                   padding: 16mm;
                   box-sizing: border-box;
                   box-shadow: none !important;
                   border: 4px double #1e1b4b !important;
                   background: white !important;
                 }`
              : `#printable-document-area, #printable-document-area * { visibility: visible; }
                 #printable-document-area {
                   position: absolute;
                   left: 0;
                   top: 0;
                   width: 100%;
                   padding: 10mm;
                   box-shadow: none !important;
                   border: none !important;
                   background: white !important;
                 }`
          }
          .no-print { display: none !important; }
          @page { size: A4 portrait; margin: 12mm; }
        }
      `}</style>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-indigo-900 via-indigo-800 to-teal-800 text-white shadow-md no-print">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
              <School className="w-6 h-6 text-teal-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight">SiPerangkat AI</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-400/20 text-teal-200 border border-teal-300/30">
                  v3.0 Kurikulum Merdeka
                </span>
              </div>
              <p className="text-xs text-indigo-100">
                Generator Perangkat Ajar Terintegrasi (TP • ATP • Prota/Promes • KKTP • RPM • LKPD • Soal • Materi)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lastSaved && (
              <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-emerald-200 bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-400/20">
                <Save className="w-3.5 h-3.5" />
                {lastSaved}
              </span>
            )}

            <button
              onClick={() => setShowCoverModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs shadow transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Cover A4
            </button>

            <button
              onClick={() => setShowApiModal(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                apiKey
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border-emerald-300/40'
                  : 'bg-rose-500 hover:bg-rose-600 text-white border-rose-400 animate-pulse'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              {apiKey ? 'API Key Aktif' : 'Atur API Key'}
            </button>

            <button
              onClick={handleResetAll}
              title="Reset ke Contoh Awal"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-indigo-100 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Notification Banner */}
      {statusMessage.text && (
        <div className="max-w-7xl mx-auto px-4 pt-3 no-print">
          <div
            className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-medium border shadow-sm ${
              statusMessage.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button onClick={() => setStatusMessage({ type: '', text: '' })} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-5 space-y-5">
        {/* Identitas & Ruang Lingkup Semester 1 & 2 Card */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden no-print">
          <div
            onClick={() => setShowIdentitasPanel(!showIdentitasPanel)}
            className="px-5 py-3.5 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between cursor-pointer hover:bg-slate-100 transition"
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-indigo-700" />
              <h2 className="text-sm font-bold text-slate-800">
                Identitas Satuan Pendidikan & Pemetaan Materi Semester 1 dan Semester 2
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-semibold">
                Total {totalJpTahunan} JP/Tahun
              </span>
            </div>
            <button className="text-xs font-semibold text-indigo-700 flex items-center gap-1">
              {showIdentitasPanel ? (
                <>
                  Sembunyikan <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Tampilkan Form <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {showIdentitasPanel && (
            <div className="p-5 space-y-5">
              {/* Row 1: Identitas Sekolah & Guru */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Satuan Pendidikan</label>
                  <input
                    type="text"
                    value={identitas.namaSekolah}
                    onChange={(e) => handleIdentitasChange('namaSekolah', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kabupaten / Kota</label>
                  <input
                    type="text"
                    value={identitas.kabupatenKota}
                    onChange={(e) => handleIdentitasChange('kabupatenKota', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
                  <input
                    type="text"
                    value={identitas.mataPelajaran}
                    onChange={(e) => handleIdentitasChange('mataPelajaran', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Fase</label>
                    <select
                      value={identitas.fase}
                      onChange={(e) => handleIdentitasChange('fase', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="Fase A">Fase A (Kls 1-2)</option>
                      <option value="Fase B">Fase B (Kls 3-4)</option>
                      <option value="Fase C">Fase C (Kls 5-6)</option>
                      <option value="Fase D">Fase D (SMP)</option>
                      <option value="Fase E">Fase E (Kls 10)</option>
                      <option value="Fase F">Fase F (Kls 11-12)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Kelas</label>
                    <input
                      type="text"
                      value={identitas.kelas}
                      onChange={(e) => handleIdentitasChange('kelas', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Guru, Kepala Sekolah, Tahun Ajaran, Variasi KKO */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Guru Penyusun & NIP</label>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="Nama Guru"
                      value={identitas.namaGuru}
                      onChange={(e) => handleIdentitasChange('namaGuru', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="NIP Guru"
                      value={identitas.nipGuru}
                      onChange={(e) => handleIdentitasChange('nipGuru', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Kepala Sekolah & NIP</label>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="Nama Kepala Sekolah"
                      value={identitas.namaKepalaSekolah}
                      onChange={(e) => handleIdentitasChange('namaKepalaSekolah', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="NIP Kepala Sekolah"
                      value={identitas.nipKepalaSekolah}
                      onChange={(e) => handleIdentitasChange('nipKepalaSekolah', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tahun Ajaran & Tanggal TTD</label>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="2026/2027"
                      value={identitas.tahunAjaran}
                      onChange={(e) => handleIdentitasChange('tahunAjaran', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Juli 2026"
                      value={identitas.tanggalDokumen}
                      onChange={(e) => handleIdentitasChange('tanggalDokumen', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Variasi Level Kognitif (KKO)</label>
                  <select
                    value={identitas.fokusKognitif}
                    onChange={(e) => handleIdentitasChange('fokusKognitif', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none mb-1.5"
                  >
                    <option value="Seimbang & Berjenjang (C2 Memahami hingga C6 Mencipta)">
                      Seimbang Berjenjang (C2 - C6)
                    </option>
                    <option value="Penguatan Literasi & Dasar Konseptual (C1 - C4)">
                      Konseptual & Aplikasi (C1 - C4)
                    </option>
                    <option value="Berpikir Tingkat Tinggi / HOTS & Proyek (C4 - C6)">
                      Fokus HOTS & Proyek (C4 - C6)
                    </option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowKkoHelper(!showKkoHelper)}
                    className="text-[11px] font-semibold text-indigo-700 hover:underline flex items-center gap-1"
                  >
                    <Sliders className="w-3 h-3" />
                    {showKkoHelper ? 'Tutup Panduan KKO' : 'Lihat Daftar KKO Taksonomi Bloom'}
                  </button>
                </div>
              </div>

              {/* Optional KKO Helper Drawer */}
              {showKkoHelper && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs">
                  <p className="font-bold text-indigo-900 mb-2">
                    Panduan Kata Kerja Operasional (KKO) — Setiap TP wajib diawali langsung dengan KKO:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {Object.entries(KKO_REFERENCE).map(([level, verbs]) => (
                      <div key={level} className="bg-white p-2 rounded-lg border border-indigo-100">
                        <span className="font-bold text-indigo-800 block mb-0.5">{level}</span>
                        <span className="text-slate-600">{verbs.join(', ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Row 3: Pemisahan Ruang Lingkup Materi & JP Semester 1 dan Semester 2 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 text-xs">
                <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                      Semester 1 (Ganjil) — Ruang Lingkup Materi
                    </span>
                    <div className="flex items-center gap-1.5">
                      <label className="font-semibold text-blue-900">Alokasi JP:</label>
                      <input
                        type="number"
                        min="1"
                        max="300"
                        value={identitas.jpSem1}
                        onChange={(e) => handleIdentitasChange('jpSem1', Number(e.target.value))}
                        className="w-16 rounded-md border border-blue-300 bg-white px-2 py-1 text-center font-bold text-blue-900"
                      />
                      <span className="font-semibold text-blue-800">JP</span>
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    value={identitas.materiSem1}
                    onChange={(e) => handleIdentitasChange('materiSem1', e.target.value)}
                    placeholder="Tuliskan pokok materi Semester 1..."
                    className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-teal-50/50 border border-teal-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-teal-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-teal-600" />
                      Semester 2 (Genap) — Ruang Lingkup Materi
                    </span>
                    <div className="flex items-center gap-1.5">
                      <label className="font-semibold text-teal-900">Alokasi JP:</label>
                      <input
                        type="number"
                        min="1"
                        max="300"
                        value={identitas.jpSem2}
                        onChange={(e) => handleIdentitasChange('jpSem2', Number(e.target.value))}
                        className="w-16 rounded-md border border-teal-300 bg-white px-2 py-1 text-center font-bold text-teal-900"
                      />
                      <span className="font-semibold text-teal-800">JP</span>
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    value={identitas.materiSem2}
                    onChange={(e) => handleIdentitasChange('materiSem2', e.target.value)}
                    placeholder="Tuliskan pokok materi Semester 2..."
                    className="w-full rounded-lg border border-teal-200 bg-white px-3 py-2 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 8-Tab Navigation Bar */}
        <nav className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto no-print">
          <div className="flex items-center gap-1 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-indigo-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-200' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Action Toolbar for Active Tab */}
        <div className="bg-white px-5 py-3.5 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {tabs.find((t) => t.id === activeTab)?.fullLabel}
            </h3>
            <p className="text-xs text-slate-500">
              {activeTab === 'tp' && 'Rumusan TP diawali langsung Kata Kerja Operasional (KKO) dengan variasi level kognitif Semester 1 & 2.'}
              {activeTab === 'atp' && 'Pengurutan alur belajar logis beserta distribusi JP dan 8 Dimensi Profil Lulusan.'}
              {activeTab === 'prota' && 'Distribusi Program Tahunan & Program Semester dilengkapi fitur tambah baris TP manual.'}
              {activeTab === 'kktp' && 'Kriteria ketercapaian terintegrasi dengan pilihan pendekatan Rubrik, Deskripsi, dan Interval Nilai.'}
              {activeTab === 'rpm' && 'Rencana Pembelajaran Mendalam (Berkesadaran, Bermakna, Menggembirakan) berbasis referensi TP terpilih.'}
              {activeTab === 'lkpd' && 'Lembar kerja eksplorasi peserta didik siap cetak selaras dengan tujuan pembelajaran.'}
              {activeTab === 'soal' && 'Kisi-kisi asesmen sumatif otomatis beserta paket soal PG, Isian, Uraian, dan kunci jawaban.'}
              {activeTab === 'materi' && 'Ringkasan bahan bacaan guru & siswa, glosarium istilah kunci, dan daftar pustaka resmi.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tab-specific controls */}
            {activeTab === 'kktp' && (
              <select
                value={identitas.pendekatanKktp}
                onChange={(e) => handleIdentitasChange('pendekatanKktp', e.target.value)}
                className="text-xs font-semibold rounded-xl border border-slate-300 px-3 py-2 bg-slate-50 text-slate-800"
              >
                <option value="Kombinasi Rubrik & Interval Nilai">Pendekatan: Rubrik + Interval Nilai</option>
                <option value="Rubrik Penilaian 4 Kategori">Pendekatan: Rubrik 4 Kategori</option>
                <option value="Deskripsi Kriteria Ketuntasan">Pendekatan: Deskripsi Kriteria</option>
                <option value="Interval Nilai Kuantitatif">Pendekatan: Interval Nilai</option>
              </select>
            )}

            {(activeTab === 'rpm' || activeTab === 'lkpd') && (
              <select
                value={data.rpmData.selectedTpId}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    rpmData: { ...prev.rpmData, selectedTpId: e.target.value }
                  }))
                }
                className="max-w-xs text-xs font-semibold rounded-xl border border-indigo-300 px-3 py-2 bg-indigo-50 text-indigo-900"
              >
                {combinedTpOptions.map((tp) => (
                  <option key={tp.id} value={tp.id}>
                    [{tp.kode}] {tp.rumusan.slice(0, 55)}...
                  </option>
                ))}
              </select>
            )}

            {activeTab === 'soal' && (
              <button
                onClick={() => setShowKunciJawaban(!showKunciJawaban)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {showKunciJawaban ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showKunciJawaban ? 'Sembunyikan Kunci' : 'Tampilkan Kunci'}
              </button>
            )}

            {/* Generate AI Button */}
            <button
              disabled={isGenerating}
              onClick={() => {
                if (activeTab === 'tp') generateTP();
                else if (activeTab === 'atp') generateATP();
                else if (activeTab === 'prota') generateProta();
                else if (activeTab === 'kktp') generateKKTP();
                else if (activeTab === 'rpm') generateRPM();
                else if (activeTab === 'lkpd') generateLKPD();
                else if (activeTab === 'soal') generateSoal();
                else if (activeTab === 'materi') generateMateri();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating && generatingTarget === activeTab ? 'Menyusun Dokumen...' : 'Susun Otomatis (AI)'}
            </button>

            <button
              onClick={exportToWord}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              Unduh Word (.doc)
            </button>

            <button
              onClick={() => triggerPrint('document')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / PDF A4
            </button>
          </div>
        </div>

        {/* Interactive Manual Input Panels (Specific to TP and Prota tabs, hidden on print) */}
        {activeTab === 'tp' && (
          <form
            onSubmit={handleAddManualTp}
            className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-4 text-xs space-y-3 no-print"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-indigo-700" />
                Tambah Tujuan Pembelajaran (TP) Secara Manual
              </span>
              <span className="text-[11px] text-indigo-700">
                Pastikan rumusan diawali langsung Kata Kerja Operasional (KKO)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <select
                value={manualTp.semester}
                onChange={(e) => setManualTp({ ...manualTp, semester: e.target.value })}
                className="md:col-span-2 rounded-lg border border-indigo-200 bg-white px-2.5 py-2 font-semibold"
              >
                <option value="Semester 1">Semester 1</option>
                <option value="Semester 2">Semester 2</option>
              </select>
              <input
                type="text"
                placeholder="Kode (mis. TP.1.3)"
                value={manualTp.kode}
                onChange={(e) => setManualTp({ ...manualTp, kode: e.target.value })}
                className="md:col-span-2 rounded-lg border border-indigo-200 bg-white px-2.5 py-2"
              />
              <input
                type="text"
                placeholder="Lingkup Materi"
                value={manualTp.lingkupMateri}
                onChange={(e) => setManualTp({ ...manualTp, lingkupMateri: e.target.value })}
                className="md:col-span-2 rounded-lg border border-indigo-200 bg-white px-2.5 py-2"
              />
              <input
                type="text"
                required
                placeholder="Rumusan TP diawali KKO (mis. Menganalisis dampak...)"
                value={manualTp.rumusan}
                onChange={(e) => setManualTp({ ...manualTp, rumusan: e.target.value })}
                className="md:col-span-4 rounded-lg border border-indigo-200 bg-white px-2.5 py-2"
              />
              <button
                type="submit"
                className="md:col-span-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold py-2 px-3 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah TP
              </button>
            </div>
          </form>
        )}

        {activeTab === 'prota' && (
          <form
            onSubmit={handleAddManualProta}
            className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-xs space-y-3 no-print"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-950 flex items-center gap-1.5">
                <Edit3 className="w-4 h-4 text-amber-700" />
                Input TP Manual pada Program Tahunan (Prota)
              </span>
              <span className="text-[11px] text-amber-800">
                Baris TP manual otomatis terhubung ke pilihan Referensi TP pada Modul Ajar (RPM)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <select
                value={manualProta.semester}
                onChange={(e) => setManualProta({ ...manualProta, semester: e.target.value })}
                className="md:col-span-2 rounded-lg border border-amber-300 bg-white px-2.5 py-2 font-semibold"
              >
                <option value="Semester 1">Semester 1</option>
                <option value="Semester 2">Semester 2</option>
              </select>
              <input
                type="text"
                placeholder="Kode TP (TP.1.M1)"
                value={manualProta.kodeTp}
                onChange={(e) => setManualProta({ ...manualProta, kodeTp: e.target.value })}
                className="md:col-span-2 rounded-lg border border-amber-300 bg-white px-2.5 py-2"
              />
              <input
                type="text"
                required
                placeholder="Rumusan TP Manual (diawali KKO)..."
                value={manualProta.rumusanTp}
                onChange={(e) => setManualProta({ ...manualProta, rumusanTp: e.target.value })}
                className="md:col-span-4 rounded-lg border border-amber-300 bg-white px-2.5 py-2"
              />
              <input
                type="number"
                min="1"
                max="100"
                placeholder="JP"
                value={manualProta.jp}
                onChange={(e) => setManualProta({ ...manualProta, jp: Number(e.target.value) })}
                className="md:col-span-1 rounded-lg border border-amber-300 bg-white px-2 py-2 text-center font-bold"
              />
              <input
                type="text"
                placeholder="Bulan (Okt)"
                value={manualProta.bulanPelaksanaan}
                onChange={(e) => setManualProta({ ...manualProta, bulanPelaksanaan: e.target.value })}
                className="md:col-span-1 rounded-lg border border-amber-300 bg-white px-2 py-2"
              />
              <button
                type="submit"
                className="md:col-span-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-3 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Simpan ke Prota
              </button>
            </div>
          </form>
        )}

        {/* Main Printable Document Sheet */}
        <section
          id="printable-document-area"
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8"
        >
          {/* TAB 1: TUJUAN PEMBELAJARAN (TP) */}
          {activeTab === 'tp' && (
            <div>
              {renderUniformMetadataTable('DAFTAR TUJUAN PEMBELAJARAN (TP)')}
              <table className="doc-table w-full text-xs border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-100 text-slate-900">
                    <th className="border border-slate-400 px-2.5 py-2 w-10 text-center">No</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-24">Semester</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-20">Kode TP</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-40">Lingkup Materi</th>
                    <th className="border border-slate-400 px-2.5 py-2">Rumusan Tujuan Pembelajaran (Berbasis KKO)</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-32">Level Kognitif</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-10 text-center no-print">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.tpList.map((tp, idx) => (
                    <tr key={tp.id} className="hover:bg-slate-50">
                      <td className="border border-slate-400 px-2.5 py-2 text-center">{idx + 1}</td>
                      <td className="border border-slate-400 px-2.5 py-2 font-semibold">{tp.semester}</td>
                      <td className="border border-slate-400 px-2.5 py-2 font-bold text-indigo-800">{tp.kode}</td>
                      <td className="border border-slate-400 px-2.5 py-2">{tp.lingkupMateri}</td>
                      <td className="border border-slate-400 px-2.5 py-2">
                        <p className="font-medium text-slate-900">{tp.rumusan}</p>
                        {tp.indikator && (
                          <p className="text-[11px] text-slate-600 mt-1">
                            <span className="font-semibold">Indikator:</span> {tp.indikator}
                          </p>
                        )}
                      </td>
                      <td className="border border-slate-400 px-2.5 py-2 font-medium">{tp.levelKognitif}</td>
                      <td className="border border-slate-400 px-2 py-2 text-center no-print">
                        <button
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              tpList: prev.tpList.filter((item) => item.id !== tp.id)
                            }))
                          }
                          className="text-rose-600 hover:text-rose-800 p-1"
                          title="Hapus TP"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderSignatureBlock()}
            </div>
          )}

          {/* TAB 2: ALUR TUJUAN PEMBELAJARAN (ATP) */}
          {activeTab === 'atp' && (
            <div>
              {renderUniformMetadataTable('ALUR TUJUAN PEMBELAJARAN (ATP)')}
              <table className="doc-table w-full text-xs border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-100 text-slate-900">
                    <th className="border border-slate-400 px-2.5 py-2 w-12 text-center">Alur</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-24">Semester</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-20">Kode TP</th>
                    <th className="border border-slate-400 px-2.5 py-2">Rumusan Tujuan Pembelajaran</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-16 text-center">JP</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-40">8 Dimensi Profil Lulusan</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-36">Kata Kunci</th>
                  </tr>
                </thead>
                <tbody>
                  {data.atpList.map((atp, idx) => (
                    <tr key={atp.id}>
                      <td className="border border-slate-400 px-2.5 py-2 text-center font-bold">{atp.urutan || idx + 1}</td>
                      <td className="border border-slate-400 px-2.5 py-2 font-semibold">{atp.semester}</td>
                      <td className="border border-slate-400 px-2.5 py-2 font-bold text-indigo-800">{atp.kodeTp}</td>
                      <td className="border border-slate-400 px-2.5 py-2">{atp.rumusanTp}</td>
                      <td className="border border-slate-400 px-2.5 py-2 text-center font-bold">{atp.jp} JP</td>
                      <td className="border border-slate-400 px-2.5 py-2">{atp.dimensiProfil}</td>
                      <td className="border border-slate-400 px-2.5 py-2">{atp.kataKunci}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold">
                    <td colSpan={4} className="border border-slate-400 px-3 py-2 text-right">
                      Total Alokasi Jam Pelajaran Terpetakan
                    </td>
                    <td className="border border-slate-400 px-2.5 py-2 text-center">
                      {data.atpList.reduce((acc, cur) => acc + (Number(cur.jp) || 0), 0)} JP
                    </td>
                    <td colSpan={2} className="border border-slate-400 px-3 py-2 text-slate-600 font-normal">
                      Target Tahunan: {totalJpTahunan} JP
                    </td>
                  </tr>
                </tbody>
              </table>
              {renderSignatureBlock()}
            </div>
          )}

          {/* TAB 3: PROTA & PROMES */}
          {activeTab === 'prota' && (
            <div className="space-y-8">
              <div>
                {renderUniformMetadataTable('PROGRAM TAHUNAN (PROTA) & PROGRAM SEMESTER (PROMES)')}
                <h3 className="text-xs font-bold uppercase text-slate-800 mb-2">A. Program Tahunan (Prota)</h3>
                <table className="doc-table w-full text-xs border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-400 px-2.5 py-2 w-10 text-center">No</th>
                      <th className="border border-slate-400 px-2.5 py-2 w-24">Semester</th>
                      <th className="border border-slate-400 px-2.5 py-2 w-24">Kode TP</th>
                      <th className="border border-slate-400 px-2.5 py-2">Tujuan Pembelajaran</th>
                      <th className="border border-slate-400 px-2.5 py-2 w-16 text-center">JP</th>
                      <th className="border border-slate-400 px-2.5 py-2 w-32">Bulan / Minggu</th>
                      <th className="border border-slate-400 px-2 py-2 w-10 text-center no-print">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.protaList.map((row, idx) => (
                      <tr key={row.id}>
                        <td className="border border-slate-400 px-2.5 py-2 text-center">{idx + 1}</td>
                        <td className="border border-slate-400 px-2.5 py-2 font-semibold">{row.semester}</td>
                        <td className="border border-slate-400 px-2.5 py-2 font-bold text-indigo-800">
                          {row.kodeTp}
                          {row.isManual && (
                            <span className="block text-[10px] font-semibold text-amber-700 no-print">(Input Manual)</span>
                          )}
                        </td>
                        <td className="border border-slate-400 px-2.5 py-2">{row.rumusanTp}</td>
                        <td className="border border-slate-400 px-2.5 py-2 text-center font-bold">{row.jp} JP</td>
                        <td className="border border-slate-400 px-2.5 py-2">
                          <span className="font-semibold block">{row.bulanPelaksanaan}</span>
                          <span className="text-[11px] text-slate-600">{row.mingguKe}</span>
                        </td>
                        <td className="border border-slate-400 px-2 py-2 text-center no-print">
                          <button
                            onClick={() =>
                              setData((prev) => ({
                                ...prev,
                                protaList: prev.protaList.filter((item) => item.id !== row.id)
                              }))
                            }
                            className="text-rose-600 hover:text-rose-800 p-1"
                            title="Hapus Baris"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase text-slate-800 mb-2">
                  B. Matriks Distribusi Program Semester (Promes)
                </h3>
                <table className="doc-table w-full text-[11px] border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-400 px-2 py-1.5 w-20">Kode TP</th>
                      <th className="border border-slate-400 px-2 py-1.5">Tujuan Pembelajaran</th>
                      <th className="border border-slate-400 px-2 py-1.5 w-14 text-center">JP</th>
                      <th className="border border-slate-400 px-2 py-1.5 w-24 text-center">Semester</th>
                      <th className="border border-slate-400 px-2 py-1.5 w-44">Jadwal Pelaksanaan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.protaList.map((row) => (
                      <tr key={`promes-${row.id}`}>
                        <td className="border border-slate-400 px-2 py-1.5 font-bold">{row.kodeTp}</td>
                        <td className="border border-slate-400 px-2 py-1.5">{row.rumusanTp}</td>
                        <td className="border border-slate-400 px-2 py-1.5 text-center font-semibold">{row.jp}</td>
                        <td className="border border-slate-400 px-2 py-1.5 text-center">{row.semester}</td>
                        <td className="border border-slate-400 px-2 py-1.5">
                          {row.bulanPelaksanaan} — {row.mingguKe}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {renderSignatureBlock()}
            </div>
          )}

          {/* TAB 4: KKTP */}
          {activeTab === 'kktp' && (
            <div className="space-y-6">
              {renderUniformMetadataTable(`KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN (KKTP)`)}
              <div className="p-3 rounded-lg bg-slate-100 border border-slate-300 text-xs">
                <span className="font-bold">Pendekatan Asesmen Terpilih:</span> {identitas.pendekatanKktp} •{' '}
                <span className="font-bold">Kriteria Tuntas:</span> Peserta didik dinyatakan mencapai tujuan pembelajaran apabila berada minimal pada kategori <strong>Cakap</strong> (Interval <strong>66% - 85%</strong>).
              </div>

              <table className="doc-table w-full text-xs border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-400 px-2.5 py-2 w-20">Kode TP</th>
                    <th className="border border-slate-400 px-2.5 py-2 w-48">Tujuan Pembelajaran</th>
                    <th className="border border-slate-400 px-2.5 py-2">Baru Berkembang (0-40%)</th>
                    <th className="border border-slate-400 px-2.5 py-2">Layak (41-65%)</th>
                    <th className="border border-slate-400 px-2.5 py-2 bg-emerald-50">Cakap (66-85%) [Tuntas]</th>
                    <th className="border border-slate-400 px-2.5 py-2 bg-teal-50">Mahir (86-100%) [Pengayaan]</th>
                  </tr>
                </thead>
                <tbody>
                  {data.kktpList.map((k) => (
                    <tr key={k.id}>
                      <td className="border border-slate-400 px-2.5 py-2 font-bold text-indigo-800">{k.kodeTp}</td>
                      <td className="border border-slate-400 px-2.5 py-2 font-medium">{k.rumusanTp}</td>
                      <td className="border border-slate-400 px-2.5 py-2">{k.baruBerkembang}</td>
                      <td className="border border-slate-400 px-2.5 py-2">{k.layak}</td>
                      <td className="border border-slate-400 px-2.5 py-2 bg-emerald-50/40">{k.cakap}</td>
                      <td className="border border-slate-400 px-2.5 py-2 bg-teal-50/40">{k.mahir}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="text-xs border border-slate-400 p-3 rounded">
                <p className="font-bold mb-1">Tindak Lanjut Hasil Asesmen Berdasarkan Interval Nilai:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>0% – 40% (Baru Berkembang):</strong> Belum mencapai ketuntasan, memerlukan bimbingan individual dan remedial pada seluruh bagian materi.</li>
                  <li><strong>41% – 65% (Layak):</strong> Belum mencapai ketuntasan, memerlukan remedial pada indikator tertentu yang belum dikuasai.</li>
                  <li><strong>66% – 85% (Cakap):</strong> Sudah mencapai ketuntasan tujuan pembelajaran, tidak perlu remedial.</li>
                  <li><strong>86% – 100% (Mahir):</strong> Sudah mencapai ketuntasan dan diberikan tantangan pengayaan atau tutor sebaya.</li>
                </ul>
              </div>
              {renderSignatureBlock()}
            </div>
          )}

          {/* TAB 5: RPM / MODUL AJAR */}
          {activeTab === 'rpm' && (
            <div className="space-y-5 text-xs">
              {renderUniformMetadataTable(
                'RENCANA PEMBELAJARAN MENDALAM (RPM / MODUL AJAR)',
                selectedTpForRpm?.semester || 'Semester 1'
              )}

              {/* I. Identifikasi & Desain */}
              <table className="doc-table w-full border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-100">
                    <th colSpan={2} className="border border-slate-400 px-3 py-2 text-left uppercase">
                      I. Identifikasi & Desain Pembelajaran Mendalam
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2 w-1/4">Tujuan Pembelajaran (Referensi)</td>
                    <td className="border border-slate-400 px-3 py-2 font-bold text-indigo-950">
                      [{selectedTpForRpm?.kode}] {selectedTpForRpm?.rumusan}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Alokasi Pertemuan</td>
                    <td className="border border-slate-400 px-3 py-2">{data.rpmData.jumlahPertemuan}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">8 Dimensi Profil Lulusan</td>
                    <td className="border border-slate-400 px-3 py-2">
                      {(data.rpmData.dimensiLulusan || []).join(' • ')}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Kesiapan Peserta Didik</td>
                    <td className="border border-slate-400 px-3 py-2">{data.rpmData.kesiapanMurid}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Praktik Pedagogis</td>
                    <td className="border border-slate-400 px-3 py-2">{data.rpmData.praktikPedagogis}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Kemitraan & Lingkungan</td>
                    <td className="border border-slate-400 px-3 py-2">
                      <strong>Kemitraan:</strong> {data.rpmData.kemitraan} <br />
                      <strong>Lingkungan:</strong> {data.rpmData.lingkunganBelajar}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Pemanfaatan Digital</td>
                    <td className="border border-slate-400 px-3 py-2">{data.rpmData.pemanfaatanDigital}</td>
                  </tr>
                </tbody>
              </table>

              {/* II. Pengalaman Belajar (Berkesadaran, Bermakna, Menggembirakan) */}
              <div className="space-y-4">
                <h3 className="font-bold uppercase text-slate-900 border-b border-slate-300 pb-1">
                  II. Pengalaman Belajar (Prinsip Berkesadaran, Bermakna, dan Menggembirakan)
                </h3>
                {(data.rpmData.pertemuan || []).map((pt) => (
                  <table key={pt.nomor} className="doc-table w-full border-collapse border border-slate-400">
                    <thead>
                      <tr className="bg-indigo-50">
                        <th colSpan={2} className="border border-slate-400 px-3 py-2 text-left text-indigo-950">
                          Pertemuan Ke-{pt.nomor}: {pt.fokus}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2 w-1/4">
                          Kegiatan Awal <br />
                          <span className="text-[10px] font-normal text-slate-600">(Berkesadaran & Menggembirakan)</span>
                        </td>
                        <td className="border border-slate-400 px-3 py-2 whitespace-pre-line">{pt.awal}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-blue-50/50 font-semibold px-3 py-2">
                          Kegiatan Inti — Tahap 1: <br />
                          <span className="text-blue-900 font-bold">MEMAHAMI</span>
                        </td>
                        <td className="border border-slate-400 px-3 py-2 whitespace-pre-line">{pt.memahami}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-teal-50/50 font-semibold px-3 py-2">
                          Kegiatan Inti — Tahap 2: <br />
                          <span className="text-teal-900 font-bold">MENGAPLIKASI</span>
                        </td>
                        <td className="border border-slate-400 px-3 py-2 whitespace-pre-line">{pt.mengaplikasi}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-amber-50/50 font-semibold px-3 py-2">
                          Kegiatan Inti — Tahap 3: <br />
                          <span className="text-amber-900 font-bold">MEREFLEKSI</span>
                        </td>
                        <td className="border border-slate-400 px-3 py-2 whitespace-pre-line">{pt.merefleksi}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Kegiatan Penutup</td>
                        <td className="border border-slate-400 px-3 py-2 whitespace-pre-line">{pt.penutup}</td>
                      </tr>
                    </tbody>
                  </table>
                ))}
              </div>

              {/* III. Asesmen Pembelajaran */}
              <table className="doc-table w-full border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-100">
                    <th colSpan={2} className="border border-slate-400 px-3 py-2 text-left uppercase">
                      III. Asesmen Pembelajaran
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2 w-1/4">Asesmen Awal (Diagnostik)</td>
                    <td className="border border-slate-400 px-3 py-2">{data.rpmData.asesmenAwal}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Asesmen Proses (Formatif)</td>
                    <td className="border border-slate-400 px-3 py-2">{data.rpmData.asesmenProses}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-400 bg-slate-50 font-semibold px-3 py-2">Asesmen Akhir (Sumatif)</td>
                    <td className="border border-slate-400 px-3 py-2">{data.rpmData.asesmenAkhir}</td>
                  </tr>
                </tbody>
              </table>
              {renderSignatureBlock()}
            </div>
          )}

          {/* TAB 6: LKPD */}
          {activeTab === 'lkpd' && (
            <div className="space-y-5 text-xs">
              {renderUniformMetadataTable(
                'LEMBAR KERJA PESERTA DIDIK (LKPD)',
                selectedTpForRpm?.semester || 'Semester 1'
              )}

              <div className="border-2 border-slate-800 rounded-xl p-4 bg-slate-50/60">
                <h3 className="text-base font-bold text-center text-slate-900 mb-3">{data.lkpdData.judulLkpd}</h3>
                <div className="grid grid-cols-2 gap-3 text-xs border-t border-slate-300 pt-3">
                  <div>
                    <p><strong>Nama Peserta Didik / Kelompok:</strong> ........................................</p>
                    <p className="mt-1.5"><strong>Anggota:</strong> 1. .................... 2. .................... 3. ....................</p>
                  </div>
                  <div>
                    <p><strong>Kelas / No. Absen:</strong> {identitas.kelas} / ..........</p>
                    <p className="mt-1.5"><strong>Hari / Tanggal:</strong> ........................................</p>
                  </div>
                </div>
              </div>

              <div className="p-3.5 border border-slate-400 rounded-lg">
                <p className="font-bold text-slate-900 mb-1">A. Tujuan Pembelajaran:</p>
                <p>[{selectedTpForRpm?.kode}] {selectedTpForRpm?.rumusan}</p>
              </div>

              <div className="p-3.5 border border-slate-400 rounded-lg">
                <p className="font-bold text-slate-900 mb-1">B. Petunjuk Pengerjaan:</p>
                <p className="whitespace-pre-line">{data.lkpdData.petunjukBelajar}</p>
              </div>

              <div className="p-3.5 border border-slate-400 rounded-lg bg-amber-50/40">
                <p className="font-bold text-slate-900 mb-1">C. Ayo Mengamati & Berpikir (Pemantik):</p>
                <p>{data.lkpdData.pemantik}</p>
              </div>

              <div>
                <p className="font-bold text-slate-900 mb-2">D. Langkah Kegiatan Eksplorasi:</p>
                <ol className="list-decimal pl-5 space-y-1.5">
                  {(data.lkpdData.langkahKegiatan || []).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              {Array.isArray(data.lkpdData.tabelPengamatan) && data.lkpdData.tabelPengamatan.length > 0 && (
                <div>
                  <p className="font-bold text-slate-900 mb-2">E. Tabel Hasil Pengamatan:</p>
                  <table className="doc-table w-full border-collapse border border-slate-400">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-400 px-2.5 py-1.5 w-10 text-center">No</th>
                        <th className="border border-slate-400 px-2.5 py-1.5">Aktivitas / Objek Diamati</th>
                        <th className="border border-slate-400 px-2.5 py-1.5">Komponen / Bagian Terlibat</th>
                        <th className="border border-slate-400 px-2.5 py-1.5">Identifikasi Konsep</th>
                        <th className="border border-slate-400 px-2.5 py-1.5">Keterangan Hasil</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.lkpdData.tabelPengamatan.map((row, i) => (
                        <tr key={i}>
                          <td className="border border-slate-400 px-2.5 py-2 text-center">{i + 1}</td>
                          <td className="border border-slate-400 px-2.5 py-2">{row.aktivitas}</td>
                          <td className="border border-slate-400 px-2.5 py-2">{row.bagianTubuh}</td>
                          <td className="border border-slate-400 px-2.5 py-2">{row.jenisSendi}</td>
                          <td className="border border-slate-400 px-2.5 py-2">{row.arahGerak}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div>
                <p className="font-bold text-slate-900 mb-2">F. Pertanyaan Diskusi & Refleksi:</p>
                <div className="space-y-3">
                  {(data.lkpdData.pertanyaanDiskusi || []).map((q, i) => (
                    <div key={i} className="border border-slate-400 rounded-lg p-3">
                      <p className="font-semibold">{i + 1}. {q}</p>
                      <div className="mt-2 border-b border-dotted border-slate-400 h-6" />
                      <div className="mt-2 border-b border-dotted border-slate-400 h-6" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: BANK SOAL & KISI-KISI */}
          {activeTab === 'soal' && (
            <div className="space-y-6 text-xs">
              {renderUniformMetadataTable('KISI-KISI & NASKAH SOAL ASESMEN SUMATIF')}

              <div>
                <h3 className="font-bold uppercase text-slate-900 mb-2">A. Kisi-Kisi Penyusunan Soal Sumatif</h3>
                <table className="doc-table w-full border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-400 px-2 py-1.5 w-10 text-center">No</th>
                      <th className="border border-slate-400 px-2 py-1.5 w-20">Kode TP</th>
                      <th className="border border-slate-400 px-2 py-1.5 w-36">Materi Pokok</th>
                      <th className="border border-slate-400 px-2 py-1.5">Indikator Soal</th>
                      <th className="border border-slate-400 px-2 py-1.5 w-32">Level Kognitif</th>
                      <th className="border border-slate-400 px-2 py-1.5 w-28">Bentuk Soal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.soalData.kisiKisi || []).map((k) => (
                      <tr key={k.no}>
                        <td className="border border-slate-400 px-2 py-1.5 text-center">{k.no}</td>
                        <td className="border border-slate-400 px-2 py-1.5 font-bold">{k.kodeTp}</td>
                        <td className="border border-slate-400 px-2 py-1.5">{k.materi}</td>
                        <td className="border border-slate-400 px-2 py-1.5">{k.indikator}</td>
                        <td className="border border-slate-400 px-2 py-1.5">{k.level}</td>
                        <td className="border border-slate-400 px-2 py-1.5">{k.bentuk}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold uppercase text-slate-900 border-b border-slate-300 pb-1">
                  B. Naskah Soal Asesmen Sumatif
                </h3>

                <div>
                  <p className="font-bold mb-2">I. Pilihan Ganda — Berilah tanda silang (X) pada huruf A, B, C, atau D yang paling tepat!</p>
                  <div className="space-y-3">
                    {(data.soalData.pilihanGanda || []).map((pg) => (
                      <div key={pg.no} className="pl-2">
                        <p className="font-medium">{pg.no}. {pg.pertanyaan}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-4 mt-1">
                          <p>A. {pg.opsiA}</p>
                          <p>B. {pg.opsiB}</p>
                          <p>C. {pg.opsiC}</p>
                          <p>D. {pg.opsiD}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-bold mb-2">II. Isian Singkat — Isilah titik-titik di bawah ini dengan jawaban yang benar!</p>
                  <div className="space-y-2">
                    {(data.soalData.isianSingkat || []).map((is) => (
                      <p key={is.no} className="pl-2">{is.no}. {is.pertanyaan}</p>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-bold mb-2">III. Uraian — Jawablah pertanyaan berikut secara jelas dan lengkap!</p>
                  <div className="space-y-2.5">
                    {(data.soalData.uraian || []).map((ur) => (
                      <p key={ur.no} className="pl-2">{ur.no}. {ur.pertanyaan}</p>
                    ))}
                  </div>
                </div>
              </div>

              {showKunciJawaban && (
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-300 space-y-2">
                  <h4 className="font-bold text-emerald-950 uppercase">C. Kunci Jawaban & Pedoman Penskoran</h4>
                  <p>
                    <strong>Pilihan Ganda:</strong>{' '}
                    {(data.soalData.pilihanGanda || []).map((pg) => `${pg.no}. ${pg.kunci}`).join(' | ')}
                  </p>
                  <p>
                    <strong>Isian Singkat:</strong>{' '}
                    {(data.soalData.isianSingkat || []).map((is) => `${is.no}. ${is.kunci}`).join(' | ')}
                  </p>
                  <div>
                    <strong>Pedoman Uraian:</strong>
                    <ul className="list-disc pl-5 mt-1 space-y-1">
                      {(data.soalData.uraian || []).map((ur) => (
                        <li key={ur.no}><strong>No. {ur.no}:</strong> {ur.pedoman}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              {renderSignatureBlock()}
            </div>
          )}

          {/* TAB 8: MATERI AJAR, GLOSARIUM & DAFTAR PUSTAKA */}
          {activeTab === 'materi' && (
            <div className="space-y-6 text-xs">
              {renderUniformMetadataTable('BAHAN BACAAN (MATERI AJAR), GLOSARIUM & DAFTAR PUSTAKA')}

              <div className="space-y-3">
                <h3 className="font-bold uppercase text-slate-900 border-b border-slate-300 pb-1">
                  A. Ringkasan Bahan Bacaan Guru & Peserta Didik
                </h3>
                {(data.materiData.ringkasanMateri || []).map((m, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-300 bg-slate-50/40">
                    <h4 className="font-bold text-indigo-950 text-sm mb-1">{m.judul}</h4>
                    <p className="leading-relaxed text-slate-800 whitespace-pre-line">{m.konten}</p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-bold uppercase text-slate-900 mb-2">B. Glosarium Istilah Kunci</h3>
                <table className="doc-table w-full border-collapse border border-slate-400">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-400 px-3 py-2 w-10 text-center">No</th>
                      <th className="border border-slate-400 px-3 py-2 w-48">Istilah</th>
                      <th className="border border-slate-400 px-3 py-2">Definisi / Pengertian Operasional</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.materiData.glosarium || []).map((g, idx) => (
                      <tr key={idx}>
                        <td className="border border-slate-400 px-3 py-1.5 text-center">{idx + 1}</td>
                        <td className="border border-slate-400 px-3 py-1.5 font-bold text-slate-900">{g.istilah}</td>
                        <td className="border border-slate-400 px-3 py-1.5">{g.definisi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className="font-bold uppercase text-slate-900 border-b border-slate-300 pb-1 mb-2">
                  C. Daftar Pustaka
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-800">
                  {(data.materiData.daftarPustaka || []).map((dp, idx) => (
                    <li key={idx}>{dp}</li>
                  ))}
                </ul>
              </div>
              {renderSignatureBlock()}
            </div>
          )}
        </section>
      </main>

      {/* MODAL 1: PENGATURAN API KEY MANDIRI (BYOK) */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-indigo-700" />
                <h3 className="font-bold text-slate-900 text-base">Pengaturan Gemini API Key Mandiri</h3>
              </div>
              <button onClick={() => setShowApiModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Setiap guru menggunakan kuota API Key masing-masing yang disimpan aman secara lokal di browser Anda (tidak dikirim ke server mana pun selain Google Gemini API).
            </p>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs space-y-1.5">
              <p className="font-bold text-indigo-950">Belum punya API Key gratis?</p>
              <p className="text-indigo-800">
                Dapatkan kunci API resmi dari Google AI Studio dalam 1 menit:
              </p>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-indigo-700 underline hover:text-indigo-900"
              >
                Buka Google AI Studio (Buat API Key) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Masukkan Google Gemini API Key</label>
                <input
                  type="password"
                  defaultValue={apiKey}
                  id="gemini-api-key-input"
                  placeholder="AIzaSy..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Pilih Model AI</label>
                <select
                  defaultValue={modelName}
                  id="gemini-model-select"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Cepat & Direkomendasikan)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Analisis Mendalam)</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash (Alternatif Stabil)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowApiModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const k = document.getElementById('gemini-api-key-input')?.value || '';
                  const m = document.getElementById('gemini-model-select')?.value || 'gemini-2.5-flash';
                  handleSaveApiKey(k, m);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold shadow cursor-pointer"
              >
                Simpan Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CETAK COVER A4 DENGAN UNGGAH LOGO SEKOLAH */}
      {showCoverModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-5 shadow-2xl border border-slate-200 my-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 mb-4 no-print">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-base">Pratinjau & Cetak Cover Perangkat Pembelajaran (A4)</h3>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {identitas.logoSekolah ? 'Ganti Logo Sekolah' : 'Unggah Logo Sekolah'}
                </button>
                {identitas.logoSekolah && (
                  <button
                    onClick={() => handleIdentitasChange('logoSekolah', '')}
                    className="px-2.5 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    Hapus Logo
                  </button>
                )}
                <button
                  onClick={() => triggerPrint('cover')}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Cover A4
                </button>
                <button
                  onClick={() => setShowCoverModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* A4 Cover Sheet Preview */}
            <div className="flex justify-center bg-slate-200/70 p-4 rounded-xl overflow-auto max-h-[75vh]">
              <div
                id="printable-cover-a4"
                className="bg-white w-[210mm] min-h-[285mm] p-12 border-4 border-double border-indigo-950 shadow-lg flex flex-col justify-between text-center text-slate-900"
              >
                {/* Top Header */}
                <div className="space-y-4 pt-4">
                  <p className="text-sm font-bold tracking-widest uppercase text-indigo-900">
                    PEMERINTAH {identitas.kabupatenKota.toUpperCase()} <br />
                    DINAS PENDIDIKAN DAN KEBUDAYAAN
                  </p>
                  <div className="w-32 h-1 bg-indigo-900 mx-auto rounded-full" />
                  <h1 className="text-3xl font-extrabold tracking-wide uppercase text-slate-950 whitespace-pre-line pt-4 leading-snug">
                    {identitas.judulCover}
                  </h1>
                  <p className="text-sm font-semibold text-teal-800 uppercase tracking-wider">
                    SEMESTER 1 (GANJIL) & SEMESTER 2 (GENAP)
                  </p>
                </div>

                {/* School Logo Centerpiece */}
                <div className="my-6 flex flex-col items-center justify-center">
                  {identitas.logoSekolah ? (
                    <img
                      src={identitas.logoSekolah}
                      alt="Logo Sekolah"
                      className="w-36 h-36 object-contain"
                    />
                  ) : (
                    <div className="w-36 h-36 rounded-full border-2 border-dashed border-slate-400 flex flex-col items-center justify-center text-slate-400 p-4 no-print">
                      <ImageIcon className="w-10 h-10 mb-1" />
                      <span className="text-[11px] font-medium">Logo Sekolah / Dinas</span>
                    </div>
                  )}
                </div>

                {/* Metadata Box */}
                <div className="max-w-md mx-auto w-full border-2 border-slate-800 rounded-xl p-5 bg-slate-50/70 text-left text-sm space-y-2.5">
                  <div className="grid grid-cols-3">
                    <span className="font-bold">Mata Pelajaran</span>
                    <span className="col-span-2 font-semibold">: {identitas.mataPelajaran}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold">Fase / Kelas</span>
                    <span className="col-span-2">: {identitas.fase} / {identitas.kelas}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold">Alokasi Waktu</span>
                    <span className="col-span-2">
                      : Sem 1 ({identitas.jpSem1} JP) & Sem 2 ({identitas.jpSem2} JP)
                    </span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold">Komponen</span>
                    <span className="col-span-2 text-xs">
                      : TP, ATP, Prota, Promes, KKTP, Modul Ajar (RPM), LKPD, Bank Soal & Kisi-Kisi, Bahan Ajar & Glosarium
                    </span>
                  </div>
                </div>

                {/* Author & Institution Footer */}
                <div className="space-y-6 pb-4 pt-6">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-600 font-semibold">Disusun Oleh:</p>
                    <p className="text-base font-bold underline mt-1">{identitas.namaGuru}</p>
                    <p className="text-xs text-slate-700">NIP. {identitas.nipGuru}</p>
                  </div>

                  <div className="border-t-2 border-indigo-950 pt-4">
                    <p className="text-lg font-extrabold uppercase tracking-wide text-indigo-950">
                      {identitas.namaSekolah}
                    </p>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-700 mt-0.5">
                      {identitas.kabupatenKota} • TAHUN AJARAN {identitas.tahunAjaran}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

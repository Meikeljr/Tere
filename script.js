document.getElementById('strokeForm').addEventListener('submit', function (e) {
  e.preventDefault();

  // ==========================================
  // 1. AMBIL & VALIDASI MASUKAN USER
  // ==========================================
  const age = parseFloat(document.getElementById('age').value);
  const weight = parseFloat(document.getElementById('weight').value);
  const height = parseFloat(document.getElementById('height').value);
  const hypertension = parseInt(document.getElementById('hypertension').value, 10) || 0; // 1 = Ya, 0 = Tidak
  const diabetes = parseInt(document.getElementById('diabetes').value, 10) || 0;         // 1 = Ya, 0 = Tidak
  const cholesterol = parseInt(document.getElementById('cholesterol').value, 10) || 0;      // 1 = Ya, 0 = Tidak
  const familyHistory = parseInt(document.getElementById('familyHistory').value, 10) || 0;  // 1 = Ya, 0 = Tidak
  const smoking = document.getElementById('smoking').value;                                 // 'tidak', 'pernah', 'aktif'
  const exercise = document.getElementById('exercise').value;                               // 'rutin', 'kurang', 'jarang'

  if (isNaN(age) || age <= 0 || isNaN(weight) || weight <= 0 || isNaN(height) || height <= 0) {
    alert('Mohon lengkapi data Usia, Berat Badan, dan Tinggi Badan dengan nilai yang valid.');
    return;
  }

  // Hitung Nilai Antropometri (BMI)
  const heightM = height / 100;
  const bmiValue = weight / (heightM * heightM);
  const bmiFormatted = bmiValue.toFixed(1);
  const isHighBmi = bmiValue >= 25.0;

  // ==========================================
  // 2. KALKULASI ALGORITMA CERTAINTY FACTOR (CF)
  // ==========================================
  const cfList = [];

  // Evaluasi Penyakit Komorbid Utama
  if (hypertension === 1) cfList.push(0.85); // Hipertensi (Pemicu Utama)
  if (diabetes === 1) cfList.push(0.65);     // Diabetes
  if (cholesterol === 1) cfList.push(0.55);  // Kolesterol

  // Evaluasi Perilaku Merokok
  if (smoking === 'aktif') cfList.push(0.75);
  else if (smoking === 'pernah') cfList.push(0.35);

  // Evaluasi IMT Tinggi (BMI >= 25.0)
  if (isHighBmi) cfList.push(0.50);

  // Evaluasi Usia (Kategori Gradual)
  if (age >= 60) cfList.push(0.60);
  else if (age >= 40) cfList.push(0.40);

  // Evaluasi Riwayat Keluarga
  if (familyHistory === 1) cfList.push(0.40);

  // Evaluasi Aktivitas Olahraga
  if (exercise === 'jarang') cfList.push(0.35);
  else if (exercise === 'kurang') cfList.push(0.20);

  // Hitung Kombinasi Sekuensial CF (CF Combine)
  let cfCombine = 0;
  if (cfList.length > 0) {
    cfCombine = cfList[0];
    for (let i = 1; i < cfList.length; i++) {
      cfCombine = cfCombine + cfList[i] * (1 - cfCombine);
    }
  }

  const cfPercentage = Math.round(cfCombine * 100);

  // ==========================================
  // 3. GENERASI SARAN SPESIFIK BERDASARKAN INPUT USER
  // ==========================================
  const listSaranKlinis = [];

  if (hypertension === 1) {
    listSaranKlinis.push('<strong>Tekanan Darah & Garam:</strong> Batasi konsumsi garam dapur maksimal 1 sendok teh/hari, patuhi jadwal minum obat darah tinggi secara rutin, dan pantau tekanan darah berkala.');
  }
  if (diabetes === 1) {
    listSaranKlinis.push('<strong>Gula Darah:</strong> Kurangi makanan atau minuman manis tinggi gula dan lakukan kontrol kadar gula darah secara rutin.');
  }
  if (cholesterol === 1) {
    listSaranKlinis.push('<strong>Lemak & Kolesterol:</strong> Batasi makanan berlemak jenuh atau gorengan serta periksakan kadar kolesterol secara berkala.');
  }
  if (isHighBmi) {
    listSaranKlinis.push(`<strong>Indeks Massa Tubuh (IMT ${bmiFormatted}):</strong> IMT Anda berada di atas batas normal (&ge; 25,0). Upayakan penurunan berat badan bertahap melalui pengaturan porsi kalori dan pola makan seimbang.`);
  }
  if (smoking === 'aktif') {
    listSaranKlinis.push('<strong>Penghentian Merokok:</strong> Hentikan kebiasaan merokok karena paparan oksidan/zat kimia rokok dapat merusak pembuluh darah.');
  } else if (smoking === 'pernah') {
    listSaranKlinis.push('<strong>Pemulihan Pembuluh Darah:</strong> Pertahankan status bebas rokok dan imbangi dengan gaya hidup sehat untuk membantu pemulihan kondisi tubuh.');
  }
  if (exercise === 'jarang' || exercise === 'kurang') {
    listSaranKlinis.push('<strong>Aktivitas Fisik & Olahraga:</strong> Tingkatkan frekuensi olahraga (seperti jalan cepat) secara bertahap hingga minimal 30 menit, 3&ndash;5 kali per minggu (atau sekitar 150 menit/minggu).');
  }
  if (age >= 40) {
    listSaranKlinis.push('<strong>Kewaspadaan Usia:</strong> Memasuki usia 40 tahun ke atas, lakukan pemeriksaan tekanan darah, gula darah, dan kolesterol secara rutin meskipun kondisi fisik terlihat baik.');
  }
  if (familyHistory === 1) {
    listSaranKlinis.push('<strong>Riwayat Keluarga:</strong> Karena terdapat riwayat keluarga, terapkan gaya hidup sehat sejak dini dan lakukan skrining kesehatan berkala di fasilitas kesehatan.');
  }

  // Fallback jika status Risiko Sedang/Tinggi tercapai namun listSaranKlinis masih kosong
  if (listSaranKlinis.length === 0) {
    listSaranKlinis.push('<strong>Pemeriksaan Rutin & Gaya Hidup:</strong> Lakukan pemeriksaan kesehatan berkala dan pertahankan pola makan bergizi seimbang, aktivitas fisik teratur, tidur cukup, serta pengelolaan stres.');
  }

  // ==========================================
  // 4. PENENTUAN STATUS TRIASE & SUSUN HTML SARAN
  // ==========================================
  let statusKategori = '';
  let warnaTema = '';
  let htmlSaranAkhir = '';

  const saranItemsHtml = listSaranKlinis
    .map(saran => `<li class="mb-2">${saran}</li>`)
    .join('');

  if (cfPercentage >= 75) {
    statusKategori = 'Risiko Tinggi (Sangat Rentan)';
    warnaTema = 'danger';

    htmlSaranAkhir = `
      <div class="alert alert-danger mb-3">
        <h6 class="fw-bold mb-2"><i class="bi bi-exclamation-octagon-fill me-2"></i>Instruksi Tindakan Medis Segera:</h6>
        <p class="mb-1">Hasil analisis menunjukkan tingkat kerentanan tinggi. Sangat disarankan untuk segera berkonsultasi dan berobat teratur ke fasilitas kesehatan terdekat.</p>
      </div>
      <h6 class="fw-bold text-dark mb-2">Panduan Intervensi Mandiri (Sesuai Kondisi Anda):</h6>
      <ul class="mb-0 ps-3">
        ${saranItemsHtml}
      </ul>
    `;
  } else if (cfPercentage >= 40) {
    statusKategori = 'Risiko Sedang (Waspada Dini)';
    warnaTema = 'warning';

    htmlSaranAkhir = `
      <div class="alert alert-warning mb-3">
        <h6 class="fw-bold mb-2"><i class="bi bi-exclamation-triangle-fill me-2"></i>Langkah Waspada Dini:</h6>
        <p class="mb-1">Anda memiliki faktor risiko yang perlu dikendalikan sejak dini melalui modifikasi gaya hidup dan pemeriksaan rutin.</p>
      </div>
      <h6 class="fw-bold text-dark mb-2">Rekomendasi Perbaikan Gaya Hidup (Sesuai Input Anda):</h6>
      <ul class="mb-0 ps-3">
        ${saranItemsHtml}
      </ul>
    `;
  } else {
    statusKategori = 'Risiko Rendah (Kondisi Baik)';
    warnaTema = 'success';

    htmlSaranAkhir = `
      <div class="alert alert-success mb-3">
        <h6 class="fw-bold mb-2"><i class="bi bi-check-circle-fill me-2"></i>Kondisi Tubuh Terkontrol dengan Baik:</h6>
        <p class="mb-0">Saat ini Anda berada dalam kategori risiko rendah. Pertahankan kebiasaan hidup sehat Anda.</p>
      </div>
      <h6 class="fw-bold text-dark mb-2">Edukasi Pencegahan (CERDIK):</h6>
      <ul class="mb-0 ps-3">
        <li class="mb-1"><strong>C - Cek Kesehatan:</strong> Periksa tekanan darah, gula darah, dan kolesterol secara rutin.</li>
        <li class="mb-1"><strong>E - Enyahkan Asap Rokok:</strong> Hindari merokok dan paparan asap rokok.</li>
        <li class="mb-1"><strong>R - Rajin Aktivitas Fisik:</strong> Lakukan aktivitas fisik dan olahraga teratur.</li>
        <li class="mb-1"><strong>D - Diet Seimbang:</strong> Atur pola makan dengan gizi seimbang serta batasi gula, garam, dan lemak berlebih.</li>
        <li class="mb-1"><strong>I - Istirahat Cukup:</strong> Jaga kualitas dan waktu tidur yang cukup.</li>
        <li class="mb-1"><strong>K - Kelola Stres:</strong> Kelola stres dengan baik agar tidak memicu kenaikan tekanan darah atau gula darah.</li>
      </ul>
    `;
  }

  // ==========================================
  // 5. TAMPILKAN HASIL KE ELEMEN DOM
  // ==========================================
  const resultCard = document.getElementById('resultCard');
  const progressBar = document.getElementById('riskProgressBar');
  const riskStatus = document.getElementById('riskStatus');
  const recommendationBox = document.getElementById('recommendationBox');

  progressBar.className = `progress-bar progress-bar-striped progress-bar-animated bg-${warnaTema}`;
  progressBar.style.width = `${cfPercentage}%`;
  progressBar.innerText = '';

  riskStatus.innerText = statusKategori;
  riskStatus.className = `fw-extrabold m-0 text-${warnaTema}`;

  recommendationBox.innerHTML = htmlSaranAkhir;

  resultCard.classList.remove('d-none');
  resultCard.scrollIntoView({ behavior: 'smooth' });
});

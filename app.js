
/* =========================================
   SIJAGA BMN - SISTEM PENGELOLAAN BMN
   ========================================= */

const $ = (id) => document.getElementById(id);

const DEFAULT_A = [
  {
    k: "AST-001",
    n: "AC Panasonic TU",
    b: "TATA USAHA",
    l: "Tata Usaha",
    c: "Baik",
    t: "2024",
    e: "AC ruang TU"
  },
  {
    k: "AST-002",
    n: "Printer Epson",
    b: "YANVERDOKJAL",
    l: "Dokjal",
    c: "Perlu Pemeliharaan",
    t: "2023",
    e: "Printer operasional"
  }
];

let A = SIJAGAData.read("sijaga_assets", null) || DEFAULT_A;
let R = SIJAGAData.read("sijaga_maintenance", []);
let D = SIJAGAData.read("sijaga_damage", []);
let H = SIJAGAData.read("sijaga_history", []);

let P = "mingguan";
let pendingPhoto = "";

let calendarCursor = new Date();
calendarCursor.setDate(1);

let selectedCalendarDate = new Date().toLocaleDateString("en-CA");

/* =========================================
   PENYIMPANAN DATA
   ========================================= */

function saveData() {
  const a = SIJAGAData.write("sijaga_assets", A);
  const r = SIJAGAData.write("sijaga_maintenance", R);
  const d = SIJAGAData.write("sijaga_damage", D);
  const h = SIJAGAData.write("sijaga_history", H);

  return a && r && d && h;
}

function hist(k, b, aktivitas, status, ket) {
  H.push({
    w: new Date().toLocaleString("id-ID"),
    k,
    b,
    a: aktivitas,
    s: status,
    e: ket,
    p: sessionStorage.u || "Admin"
  });
}

/* =========================================
   KEAMANAN TAMPILAN TEKS
   ========================================= */

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function badge(status) {
  return `<span class="status">${esc(status || "-")}</span>`;
}

function msg(message) {
  const toast = $("toast");
  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(window.sijagaToastTimer);
  window.sijagaToastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 2500);
}

/* =========================================
   LOGIN DAN LOGOUT
   ========================================= */

function loginApp(e) {
  e.preventDefault();

  const accounts = {
    admin: {
      pass: "sijaga123",
      name: "Admin",
      role: "Pengelola BMN"
    },
    petugas: {
      pass: "petugas123",
      name: "Petugas BMN",
      role: "Petugas Lapangan"
    }
  };

  const username = $("uid").value.trim();
  const password = $("pwd").value;
  const account = accounts[username];

  if (!account || password !== account.pass) {
    alert("ID atau password salah.");
    return;
  }

  sessionStorage.s = "1";
  sessionStorage.u = account.name;
  sessionStorage.role = account.role;

  $("who").textContent = account.name;
  $("userRole").textContent = account.role;
  $("login").style.display = "none";
  $("app").style.display = "block";

  render();
}

function logout() {
  sessionStorage.clear();
  location.reload();
}

function checkLogin() {
  if (sessionStorage.s) {
    $("login").style.display = "none";
    $("app").style.display = "block";
    $("who").textContent = sessionStorage.u || "Admin";
    $("userRole").textContent =
      sessionStorage.role || "Pengelola BMN";
  }
}

/* =========================================
   MENU DAN HALAMAN
   ========================================= */

function setupReportPage() {
  const nav = document.querySelector(".nav");
  const main = document.querySelector(".content");

  if (!$("laporan")) {
    const logoutButton = nav.querySelector(".logout");

    const reportButton = document.createElement("button");
    reportButton.id = "laporanNav";
    reportButton.innerHTML = "📑 <span>Laporan</span>";
    reportButton.onclick = function () {
      page("laporan", this);
    };

    nav.insertBefore(reportButton, logoutButton);

    main.insertAdjacentHTML("beforeend", `
      <section id="laporan" class="page">
        <div class="box">
          <h3>Laporan Data BMN</h3>
          <p class="muted">
            Rekap seluruh data aset, pemeliharaan, dan kerusakan.
          </p>
          <div class="toolbar">
            <button class="primary" onclick="exportExcel()">
              ⬇ Ekspor ke Excel
            </button>
          </div>

          <h3>Data Aset</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kode</th><th>Nama Barang</th><th>Bidang</th>
                  <th>Lokasi</th><th>Kondisi</th><th>Tahun</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody id="reportAset"></tbody>
            </table>
          </div>

          <h3>Data Pemeliharaan</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th><th>Kode</th><th>Bidang</th>
                  <th>Kegiatan</th><th>Pelaksana</th>
                  <th>Status</th><th>Keterangan</th>
                </tr>
              </thead>
              <tbody id="reportRawat"></tbody>
            </table>
          </div>

          <h3>Laporan Kerusakan</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th><th>Kode</th><th>Bidang</th>
                  <th>Kerusakan</th><th>Status</th><th>Tindak Lanjut</th>
                </tr>
              </thead>
              <tbody id="reportRusak"></tbody>
            </table>
          </div>

          <h3>Riwayat Aktivitas</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Waktu</th><th>Kode</th><th>Bidang</th>
                  <th>Aktivitas</th><th>Status</th>
                  <th>Keterangan</th><th>Petugas</th>
                </tr>
              </thead>
              <tbody id="reportRiwayat"></tbody>
            </table>
          </div>
        </div>
      </section>
    `);
  }

  const dashboard = $("dashboard");

  if (!$("dashboardHistory")) {
    dashboard.insertAdjacentHTML("beforeend", `
      <div class="box" id="dashboardHistory">
        <h3>Aktivitas Terbaru</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Waktu</th><th>Kode</th><th>Bidang</th>
                <th>Aktivitas</th><th>Status</th>
              </tr>
            </thead>
            <tbody id="dashboardHistoryBody"></tbody>
          </table>
        </div>
      </div>
    `);
  }
}

function page(id, button) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  const target = $(id);
  if (!target) return;

  target.classList.add("active");

  document.querySelectorAll(".nav button").forEach(item => {
    item.classList.remove("active");
  });

  if (button) button.classList.add("active");

  $("title").textContent = button
    ? button.innerText.trim()
    : id;

  if (id === "laporan") renderReports();
}

/* =========================================
   MODAL DAN FORM
   ========================================= */

function openM(id) {
  $(id).classList.add("show");

  if (id === "rawatM") {
    if ($("frbid").value) $("rb").value = $("frbid").value;
    if (!$("rt").value) $("rt").value = today();
  }

  if (id === "rusakM") {
    if ($("flbid").value) $("lb").value = $("flbid").value;
    if (!$("lt").value) $("lt").value = today();
  }

  if (id === "asetM") {
    if ($("fbid").value) $("ab").value = $("fbid").value;
  }
}

function closeM(id) {
  $(id).classList.remove("show");
}

function today() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function periodSet(value, button) {
  P = value;

  document.querySelectorAll(".period button").forEach(item => {
    item.classList.remove("on");
  });

  button.classList.add("on");
  render();
}

function inPeriod(date) {
  if (P === "semua") return true;
  if (!date) return false;

  const d = new Date(date + "T00:00:00");
  const now = new Date();

  d.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);

  const diff = Math.floor((now - d) / 86400000);

  if (P === "mingguan") return diff >= 0 && diff <= 6;

  if (P === "bulanan") {
    return d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();
  }

  return d.getFullYear() === now.getFullYear();
}

/* =========================================
   FOTO ASET
   ========================================= */

function previewPhoto(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Pilih file gambar.");
    event.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert("Ukuran foto maksimal 2 MB.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    pendingPhoto = reader.result;
    $("photoPreview").src = pendingPhoto;
    $("photoPreview").classList.add("show");
  };

  reader.readAsDataURL(file);
}

function clearPhoto() {
  pendingPhoto = "";

  if ($("photoPreview")) {
    $("photoPreview").src = "";
    $("photoPreview").classList.remove("show");
  }

  if ($("ap")) $("ap").value = "";
}

/* =========================================
   TAMBAH DATA ASET
   ========================================= */

function addAsset(event) {
  event.preventDefault();

  const form = event.currentTarget;

  const x = {
    k: $("ak").value.trim(),
    n: $("an").value.trim(),
    b: $("ab").value,
    l: $("al").value.trim(),
    c: $("ac").value,
    t: $("at").value,
    e: $("ae").value.trim(),
    photo: pendingPhoto
  };

  if (A.some(item => item.k.toLowerCase() === x.k.toLowerCase())) {
    alert("Kode aset sudah digunakan.");
    return;
  }

  A.push(x);
  hist(x.k, x.b, "Penambahan aset", x.c, x.e || "Aset baru dicatat.");

  if (!saveData()) {
    A.pop();
    H.pop();
    return;
  }

  form.reset();
  clearPhoto();
  closeM("asetM");
  render();
  msg("Aset berhasil disimpan.");
}

/* =========================================
   TAMBAH PEMELIHARAAN
   ========================================= */

function addRawat(event) {
  event.preventDefault();

  const x = {
    k: $("rk").value.trim(),
    t: $("rt").value,
    b: $("rb").value,
    g: $("rg").value.trim(),
    p: $("rp").value.trim(),
    s: $("rs").value,
    e: $("re").value.trim()
  };

  if (!A.some(item => item.k.toLowerCase() === x.k.toLowerCase())) {
    alert("Kode aset tidak ditemukan. Periksa kembali kode aset.");
    return;
  }

  R.push(x);
  hist(x.k, x.b, x.g, x.s, x.e);

  if (!saveData()) {
    R.pop();
    H.pop();
    return;
  }

  event.target.reset();
  closeM("rawatM");
  render();
  msg("Data pemeliharaan berhasil disimpan.");
}

/* =========================================
   TAMBAH LAPORAN KERUSAKAN
   ========================================= */

function addDamage(event) {
  event.preventDefault();

  const x = {
    k: $("lk").value.trim(),
    t: $("lt").value,
    b: $("lb").value,
    s: $("ls").value,
    e: $("le").value.trim(),
    i: $("li").value.trim()
  };

  if (!A.some(item => item.k.toLowerCase() === x.k.toLowerCase())) {
    alert("Kode aset tidak ditemukan. Masukkan kode aset yang terdaftar.");
    return;
  }

  D.push(x);

  hist(
    x.k,
    x.b,
    "Laporan kerusakan",
    x.s,
    `Kerusakan: ${x.e}. Tindak lanjut: ${x.i || "Belum ada"}.`
  );

  if (!saveData()) {
    D.pop();
    H.pop();
    return;
  }

  event.target.reset();
  closeM("rusakM");
  render();
  msg("Laporan kerusakan berhasil disimpan.");
}

/* =========================================
   HAPUS DATA
   ========================================= */

function hapusAsset(kode) {
  const item = A.find(x => x.k === kode);
  if (!item) return;

  if (!confirm(
    `Hapus aset ${item.k} - ${item.n}?\n` +
    "Data pemeliharaan, kerusakan, dan riwayat terkait juga akan dihapus."
  )) return;

  const oldA = A;
  const oldR = R;
  const oldD = D;
  const oldH = H;

  A = A.filter(x => x.k !== kode);
  R = R.filter(x => x.k !== kode);
  D = D.filter(x => x.k !== kode);
  H = H.filter(x => x.k !== kode);

  if (!saveData()) {
    A = oldA;
    R = oldR;
    D = oldD;
    H = oldH;
    return;
  }

  render();
  msg("Aset dan data terkait berhasil dihapus.");
}

function hapusRawat(index) {
  if (!R[index]) return;
  if (!confirm("Hapus data pemeliharaan ini?")) return;

  const old = R[index];
  R.splice(index, 1);

  if (!saveData()) {
    R.splice(index, 0, old);
    return;
  }

  render();
  msg("Data pemeliharaan dihapus.");
}

function hapusDamage(index) {
  if (!D[index]) return;
  if (!confirm("Hapus laporan kerusakan ini?")) return;

  const old = D[index];
  D.splice(index, 1);

  if (!saveData()) {
    D.splice(index, 0, old);
    return;
  }

  render();
  msg("Laporan kerusakan dihapus.");
}

function hapusHistory(index) {
  if (!H[index]) return;
  if (!confirm("Hapus riwayat aktivitas ini?")) return;

  const old = H[index];
  H.splice(index, 1);

  if (!saveData()) {
    H.splice(index, 0, old);
    return;
  }

  render();
  msg("Riwayat aktivitas dihapus.");
}

/* =========================================
   DASHBOARD DAN TABEL UTAMA
   ========================================= */

function render() {
  $("s1").textContent = A.length;
  $("s2").textContent = A.filter(x => x.c === "Baik").length;
  $("s3").textContent =
    A.filter(x => x.c === "Perlu Pemeliharaan").length;
  $("s4").textContent =
    A.filter(x => ["Rusak", "Dalam Perbaikan"].includes(x.c)).length;

  $("dash").innerHTML = A.map(x => `
    <tr>
      <td>${esc(x.k)}</td>
      <td>${esc(x.n)}</td>
      <td>${esc(x.b)}</td>
      <td>${badge(x.c)}</td>
    </tr>
  `).join("") || `<tr><td colspan="4">Belum ada aset.</td></tr>`;

  const query = ($("search")?.value || "").toLowerCase();
  const bidangAset = $("fbid")?.value || "";

  $("asetT").innerHTML = A.filter(x =>
    (x.k + x.n + x.l).toLowerCase().includes(query) &&
    (!bidangAset || x.b === bidangAset)
  ).map(x => `
    <tr>
      <td>${esc(x.k)}</td>
      <td>${esc(x.n)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.l)}</td>
      <td>
        ${x.photo
          ? `<img class="photo-cell" src="${x.photo}" alt="Foto aset">`
          : `<span class="photo-empty">Tidak ada</span>`}
      </td>
      <td>${badge(x.c)}</td>
      <td><button class="delete" onclick="hapusAsset('${esc(x.k)}')">Hapus</button></td>
    </tr>
  `).join("") || `<tr><td colspan="7">Data aset tidak ditemukan.</td></tr>`;

  const bidangRawat = $("frbid")?.value || "";

  $("rawatT").innerHTML = R.filter(x =>
    inPeriod(x.t) && (!bidangRawat || x.b === bidangRawat)
  ).map(x => `
    <tr>
      <td>${esc(x.t)}</td>
      <td>${esc(x.k)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.g)}</td>
      <td>${esc(x.p)}</td>
      <td>${badge(x.s)}</td>
      <td>${esc(x.e)}</td>
      <td><button class="delete" onclick="hapusRawat(${R.indexOf(x)})">Hapus</button></td>
    </tr>
  `).join("") || `<tr><td colspan="8">Belum ada data pada periode ini.</td></tr>`;

  const bidangRusak = $("flbid")?.value || "";

  $("rusakT").innerHTML = D.filter(x =>
    !bidangRusak || x.b === bidangRusak
  ).map(x => `
    <tr>
      <td>${esc(x.t)}</td>
      <td>${esc(x.k)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.e)}</td>
      <td>${badge(x.s)}</td>
      <td>${esc(x.i || "-")}</td>
      <td><button class="delete" onclick="hapusDamage(${D.indexOf(x)})">Hapus</button></td>
    </tr>
  `).join("") || `<tr><td colspan="7">Belum ada laporan kerusakan.</td></tr>`;

  const filterHistory = $("fh")?.value || "";

  $("histT").innerHTML = H.filter(x =>
    !filterHistory || x.s === filterHistory
  ).slice().reverse().map(x => `
    <tr>
      <td>${esc(x.w)}</td>
      <td>${esc(x.k)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.a)}</td>
      <td>${badge(x.s)}</td>
      <td>${esc(x.e)}</td>
      <td>${esc(x.p)}</td>
      <td><button class="delete" onclick="hapusHistory(${H.indexOf(x)})">Hapus</button></td>
    </tr>
  `).join("") || `<tr><td colspan="8">Belum ada riwayat.</td></tr>`;

  renderDashboardHistory();
  renderCalendar();
  renderReports();
}

function renderDashboardHistory() {
  const body = $("dashboardHistoryBody");
  if (!body) return;

  body.innerHTML = H.slice().reverse().slice(0, 5).map(x => `
    <tr>
      <td>${esc(x.w)}</td>
      <td>${esc(x.k)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.a)}</td>
      <td>${badge(x.s)}</td>
    </tr>
  `).join("") || `<tr><td colspan="5">Belum ada aktivitas.</td></tr>`;
}

/* =========================================
   HALAMAN LAPORAN
   ========================================= */

function renderReports() {
  if (!$("reportAset")) return;

  $("reportAset").innerHTML = A.map(x => `
    <tr>
      <td>${esc(x.k)}</td>
      <td>${esc(x.n)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.l)}</td>
      <td>${esc(x.c)}</td>
      <td>${esc(x.t)}</td>
      <td>${esc(x.e)}</td>
    </tr>
  `).join("") || `<tr><td colspan="7">Belum ada data.</td></tr>`;

  $("reportRawat").innerHTML = R.map(x => `
    <tr>
      <td>${esc(x.t)}</td>
      <td>${esc(x.k)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.g)}</td>
      <td>${esc(x.p)}</td>
      <td>${esc(x.s)}</td>
      <td>${esc(x.e)}</td>
    </tr>
  `).join("") || `<tr><td colspan="7">Belum ada data.</td></tr>`;

  $("reportRusak").innerHTML = D.map(x => `
    <tr>
      <td>${esc(x.t)}</td>
      <td>${esc(x.k)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.e)}</td>
      <td>${esc(x.s)}</td>
      <td>${esc(x.i || "-")}</td>
    </tr>
  `).join("") || `<tr><td colspan="6">Belum ada data.</td></tr>`;

  $("reportRiwayat").innerHTML = H.map(x => `
    <tr>
      <td>${esc(x.w)}</td>
      <td>${esc(x.k)}</td>
      <td>${esc(x.b)}</td>
      <td>${esc(x.a)}</td>
      <td>${esc(x.s)}</td>
      <td>${esc(x.e)}</td>
      <td>${esc(x.p)}</td>
    </tr>
  `).join("") || `<tr><td colspan="7">Belum ada data.</td></tr>`;
}

/* =========================================
   EKSPOR LAPORAN KE EXCEL (CSV)
   ========================================= */

function exportExcel() {
  const rows = [];

  function addSection(title, headers, data) {
    rows.push([title]);
    rows.push(headers);
    data.forEach(item => rows.push(item));
    rows.push([]);
  }

  addSection("DATA ASET",
    ["Kode Aset", "Nama Barang", "Bidang", "Lokasi", "Kondisi", "Tahun", "Keterangan"],
    A.map(x => [x.k, x.n, x.b, x.l, x.c, x.t, x.e])
  );

  addSection("DATA PEMELIHARAAN",
    ["Tanggal", "Kode Aset", "Bidang", "Kegiatan", "Pelaksana", "Status", "Keterangan"],
    R.map(x => [x.t, x.k, x.b, x.g, x.p, x.s, x.e])
  );

  addSection("LAPORAN KERUSAKAN",
    ["Tanggal", "Kode Aset", "Bidang", "Kerusakan", "Status", "Tindak Lanjut"],
    D.map(x => [x.t, x.k, x.b, x.e, x.s, x.i])
  );

  addSection("RIWAYAT AKTIVITAS",
    ["Waktu", "Kode Aset", "Bidang", "Aktivitas", "Status", "Keterangan", "Petugas"],
    H.map(x => [x.w, x.k, x.b, x.a, x.s, x.e, x.p])
  );

  const csv = "\uFEFF" + rows.map(row =>
    row.map(value => {
      let text = String(value ?? "");
      if (/^[=+\-@]/.test(text)) text = "'" + text;
      return `"${text.replace(/"/g, '""')}"`;
    }).join(";")
  ).join("\r\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `Laporan_SIJAGA_BMN_${today()}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
  msg("Laporan berhasil diekspor. Silakan buka file dengan Excel.");
}

/* =========================================
   KALENDER PEMELIHARAAN
   ========================================= */

function dateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function changeCalendar(step) {
  calendarCursor.setMonth(calendarCursor.getMonth() + step);
  renderCalendar();
}

function selectCalendarDate(key) {
  selectedCalendarDate = key;
  renderCalendar();
}

function renderCalendar() {
  const grid = $("calendarGrid");
  if (!grid) return;

  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  $("calendarMonth").textContent =
    new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric"
    }).format(calendarCursor);

  const scheduled = new Set(R.map(x => x.t));
  let cells = "";

  for (let i = 0; i < firstDay; i++) {
    cells += `<span class="calendar-empty"></span>`;
  }

  for (let day = 1; day <= totalDays; day++) {
    const key = dateKey(year, month, day);
    const hasEvent = scheduled.has(key);
    const selected = key === selectedCalendarDate;
    const isToday = key === today();

    cells += `
      <button type="button"
        class="calendar-day ${hasEvent ? "has-event" : ""} ${selected ? "is-selected" : ""} ${isToday ? "is-today" : ""}"
        onclick="selectCalendarDate('${key}')">
        ${day}${hasEvent ? "<i></i>" : ""}
      </button>
    `;
  }

  grid.innerHTML = cells;

  const label = new Date(selectedCalendarDate + "T00:00:00")
    .toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  $("calendarDayTitle").textContent = "Jadwal · " + label;

  const events = R.filter(x => x.t === selectedCalendarDate);

  $("calendarEvents").innerHTML = events.length
    ? events.map(x => `
        <div class="calendar-event">
          <span class="event-dot"></span>
          <div>
            <b>${esc(x.g)}</b>
            <small>${esc(x.k)} · ${esc(x.b)} · ${esc(x.p)}</small>
          </div>
          <em>${esc(x.s)}</em>
        </div>
      `).join("")
    : `<p class="muted no-event">Belum ada jadwal pemeliharaan pada tanggal ini.</p>`;
}

/* =========================================
   MULAI APLIKASI
   ========================================= */

setupReportPage();
checkLogin();
render();


const DEFAULT_A=[{k:"AST-001",n:"AC Panasonic TU",b:"TATA USAHA",l:"Tata Usaha",c:"Baik",t:"2024",e:"AC ruang TU"},{k:"AST-002",n:"Printer Epson",b:"YANVERDOKJAL",l:"Dokjal",c:"Perlu Pemeliharaan",t:"2023",e:"Printer operasional"}];
let A=SIJAGAData.read("sijaga_assets", null)||DEFAULT_A;
let R=SIJAGAData.read("sijaga_maintenance", []);
let D=SIJAGAData.read("sijaga_damage", []);
let H=SIJAGAData.read("sijaga_history", []);
let P="mingguan";
function saveData() {
  const hasilA = SIJAGAData.write("sijaga_assets", A);
  const hasilR = SIJAGAData.write("sijaga_maintenance", R);
  const hasilD = SIJAGAData.write("sijaga_damage", D);
  const hasilH = SIJAGAData.write("sijaga_history", H);
  return hasilA && hasilR && hasilD && hasilH;
}
function loginApp(e){e.preventDefault();const accounts={
  admin:{pass:"sijaga123",name:"Admin",role:"Pengelola BMN"},
  petugas:{pass:"petugas123",name:"Petugas BMN",role:"Petugas Lapangan"}
};
const acc=accounts[uid.value];
if(acc&&pwd.value===acc.pass){
  sessionStorage.s=1;sessionStorage.u=acc.name;sessionStorage.role=acc.role;
  who.textContent=acc.name;userRole.textContent=acc.role;
  login.style.display="none";app.style.display="block";
}else alert("ID atau password salah");}
function logout(){sessionStorage.clear();location.reload()}if(sessionStorage.s){login.style.display="none";app.style.display="block";who.textContent=sessionStorage.u||"Admin";userRole.textContent=sessionStorage.role||"Pengelola BMN"}
function page(id,b){document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));document.getElementById(id).classList.add("active");document.querySelectorAll(".nav button").forEach(x=>x.classList.remove("active"));b.classList.add("active");title.textContent=b.innerText.trim()}
function openM(x){
 document.getElementById(x).classList.add("show");
 if(x==="rawatM"){if(frbid.value) rb.value=frbid.value;if(!rt.value) rt.value=new Date().toISOString().slice(0,10)}
 if(x==="rusakM"){if(fbid.value){} }
 if(x==="rusakM"){if(flbid.value) lb.value=flbid.value;if(!lt.value) lt.value=new Date().toISOString().slice(0,10)}
 if(x==="asetM"){if(fbid.value) ab.value=fbid.value}
}function closeM(x){document.getElementById(x).classList.remove("show")}
function periodSet(x,b){P=x;document.querySelectorAll(".period button").forEach(y=>y.classList.remove("on"));b.classList.add("on");render()}
function inPeriod(s){
 if(P==="semua")return true;
 const d=new Date(s+"T00:00:00"), n=new Date();
 d.setHours(0,0,0,0); n.setHours(0,0,0,0);
 const diff=Math.round((n-d)/86400000);
 if(P==="mingguan")return diff>=0&&diff<=6;
 if(P==="bulanan")return d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear();
 return d.getFullYear()===n.getFullYear();
}
function hist(k,b,a,s,e){H.push({w:new Date().toLocaleString("id-ID"),k,b,a,s,e,p:sessionStorage.u||"Admin"})}
function render(){
 s1.textContent=A.length;s2.textContent=A.filter(x=>x.c==="Baik").length;s3.textContent=A.filter(x=>x.c==="Perlu Pemeliharaan").length;s4.textContent=A.filter(x=>["Rusak","Dalam Perbaikan"].includes(x.c)).length;
 dash.innerHTML=A.map(x=>`<tr><td>${x.k}</td><td>${x.n}</td><td>${x.b}</td><td>${badge(x.c)}</td></tr>`).join("")||`<tr><td colspan=4>Belum ada aset.</td></tr>`;
 let q=(search?.value||"").toLowerCase(),b=fbid?.value||"";
 asetT.innerHTML=A.filter(x=>(x.k+x.n+x.l).toLowerCase().includes(q)&&(!b||x.b===b)).map(x=>`<tr><td>${x.photo?`<img class="photo-cell" src="${x.photo}" alt="Foto">`:`<div class="photo-empty">Tidak ada</div>`}</td><td>${x.k}</td><td>${x.n}</td><td>${x.b}</td><td>${x.l}</td><td>${badge(x.c)}</td><td></td><td><button class="delete" onclick="hapusAsset('${x.k}')">Hapus</button></td></tr>`).join("")||`<tr><td colspan=8>Data aset tidak ditemukan.</td></tr>`;
 let rbv=frbid?.value||"";
 rawatT.innerHTML=R.filter(x=>inPeriod(x.t)&&(!rbv||x.b===rbv)).map(x=>`<tr><td>${x.t}</td><td>${x.k}</td><td>${x.b}</td><td>${x.g}</td><td>${x.p}</td><td>${badge(x.s)}</td><td>${x.e}</td><td><button class="delete" onclick="hapusRawat(${R.indexOf(x)})">Hapus</button></td></tr>`).join("")||`<tr><td colspan=8>Belum ada data pada periode ini. Pilih "Semua" untuk melihat seluruh data.</td></tr>`;
 let lbv=flbid?.value||"";
 rusakT.innerHTML=D.filter(x=>!lbv||x.b===lbv).map(x=>`<tr><td>${x.t}</td><td>${x.k}</td><td>${x.b}</td><td>${x.e}</td><td>${badge(x.s)}</td><td>${x.i||"-"}</td><td><button class="delete" onclick="hapusDamage(${D.indexOf(x)})">Hapus</button></td></tr>`).join("")||`<tr><td colspan=7>Belum ada laporan kerusakan.</td></tr>`;
 let hf=fh?.value||"";
 histT.innerHTML=H.filter(x=>!hf||x.s===hf).slice().reverse().map(x=>`<tr><td>${x.w}</td><td>${x.k}</td><td>${x.b}</td><td>${x.a}</td><td>${badge(x.s)}</td><td>${x.e}</td><td>${x.p}</td><td><button class="delete" onclick="hapusHistory(${H.indexOf(x)})">Hapus</button></td></tr>`).join("")||`<tr><td colspan=8>Belum ada riwayat.</td></tr>`;
 
 renderCalendar();
}

let pendingPhoto="";
function previewPhoto(e){
  const file=e.target.files?.[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{pendingPhoto=reader.result;photoPreview.src=pendingPhoto;photoPreview.classList.add("show")};
  reader.readAsDataURL(file);
}
function clearPhoto(){
  pendingPhoto="";
  if(document.getElementById("photoPreview")){
    photoPreview.src="";
    photoPreview.classList.remove("show");
  }
  if(document.getElementById("ap")) ap.value="";
}

function addAsset(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const kode = document.getElementById("ak").value.trim();
  const nama = document.getElementById("an").value.trim();
  const bidang = document.getElementById("ab").value;
  const lokasi = document.getElementById("al").value.trim();

  if (!kode || !nama || !bidang || !lokasi) {
    alert("Mohon lengkapi data aset terlebih dahulu.");
    return;
  }

  if (A.some(x => x.k.toLowerCase() === kode.toLowerCase())) {
    alert("Kode aset sudah digunakan.");
    return;
  }
  const asetBaru = {
    k: kode,
    n: nama,
    b: bidang,
    l: lokasi,
    c: document.getElementById("ac").value,
    t: document.getElementById("at").value,
    e: document.getElementById("ae").value.trim(),
    photo: pendingPhoto || ""
  };

  A.push(asetBaru);
  hist(kode, bidang, "Penambahan aset", asetBaru.c,
       "Data aset baru berhasil dicatat.");

  if (!saveData()) {
    A.pop();
    H.pop();
    return;
  }

  form.reset();
  clearPhoto();
  closeM("asetM");
  render();

  alert("Aset berhasil disimpan!");
}

function addRawat(e) {
  e.preventDefault();
  const x = {
    k: rk.value.trim(),
    t: rt.value,
    b: rb.value,
    g: rg.value.trim(),
    p: rp.value.trim(),
    s: rs.value,
    e: re.value.trim()
  };

  if (!A.some(a => a.k === x.k)) {
    alert("Kode aset tidak ditemukan.");
    return;
  }

  R.push(x);
  hist(x.k, x.b, x.g, x.s, x.e);

  if (!saveData()) {
    R.pop();
    H.pop();
    return;
  }

  closeM("rawatM");
  e.target.reset();
  render();
  msg("Pemeliharaan berhasil disimpan dan tercatat");
}
function addDamage(e){e.preventDefault();const x={k:lk.value.trim(),t:lt.value,b:lb.value,s:ls.value,e:le.value.trim(),i:li.value.trim()};if(!A.some(a=>a.k===x.k)){alert("Kode aset tidak ditemukan. Masukkan kode aset yang sudah terdaftar.");return}D.push(x);hist(x.k,x.b,"Laporan kerusakan",x.s,`Kerusakan: ${x.e}. Tindak lanjut: ${x.i||"belum ada"}`);saveData();closeM("rusakM");e.target.reset();render();msg("Laporan kerusakan berhasil disimpan dan tercatat")}
function hapusAsset(k){const x=A.find(a=>a.k===k);if(!x)return;if(!confirm(`Hapus aset ${x.k} - ${x.n}?\nData pemeliharaan, kerusakan, dan riwayat terkait juga akan dihapus.`))return;A=A.filter(a=>a.k!==k);R=R.filter(r=>r.k!==k);D=D.filter(d=>d.k!==k);H=H.filter(h=>h.k!==k);saveData();render();msg("Aset berhasil dihapus")}
function hapusRawat(i){if(!R[i])return;if(!confirm(`Hapus data pemeliharaan ${R[i].k}?`))return;R.splice(i,1);saveData();render();msg("Data pemeliharaan dihapus")}
function hapusDamage(i){if(!D[i])return;if(!confirm(`Hapus laporan kerusakan ${D[i].k}?`))return;D.splice(i,1);saveData();render();msg("Laporan kerusakan dihapus")}
function hapusHistory(i){if(!H[i])return;if(!confirm(`Hapus riwayat ${H[i].k}?`))return;H.splice(i,1);saveData();render();msg("Riwayat dihapus")}
let calendarCursor=new Date();calendarCursor.setDate(1);let selectedCalendarDate=new Date().toISOString().slice(0,10);
function dateKey(y,m,d){return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`}
function changeCalendar(step){calendarCursor.setMonth(calendarCursor.getMonth()+step);renderCalendar()}
function selectCalendarDate(key){selectedCalendarDate=key;renderCalendar()}
function renderCalendar(){
 const grid=document.getElementById("calendarGrid");if(!grid)return;
 const y=calendarCursor.getFullYear(),m=calendarCursor.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
 document.getElementById("calendarMonth").textContent=new Intl.DateTimeFormat("id-ID",{month:"long",year:"numeric"}).format(calendarCursor);
 const scheduled=new Set(R.map(x=>x.t));let cells="";
 for(let i=0;i<first;i++)cells+='<span class="calendar-empty"></span>';
 for(let d=1;d<=days;d++){const key=dateKey(y,m,d),has=scheduled.has(key),sel=key===selectedCalendarDate,today=key===new Date().toISOString().slice(0,10);cells+=`<button type="button" class="calendar-day ${has?'has-event':''} ${sel?'is-selected':''} ${today?'is-today':''}" onclick="selectCalendarDate('${key}')">${d}${has?'<i></i>':''}</button>`;}
 grid.innerHTML=cells;
 const label=new Date(selectedCalendarDate+"T00:00:00").toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 document.getElementById("calendarDayTitle").textContent="Jadwal · "+label;
 const events=R.filter(x=>x.t===selectedCalendarDate);document.getElementById("calendarEvents").innerHTML=events.length?events.map(x=>`<div class="calendar-event"><span class="event-dot"></span><div><b>${x.g}</b><small>${x.k} · ${x.b} · ${x.p}</small></div><em>${x.s}</em></div>`).join(""):'<p class="muted no-event">Belum ada jadwal pemeliharaan pada tanggal ini.</p>';
}
function msg(x){toast.textContent=x;toast.style.display="block";setTimeout(()=>toast.style.display="none",2000)}render();renderCalendar();

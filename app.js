const SIFRE = "admin123";

// -- SİSTEM GİRİŞ İŞLEMLERİ --
function checkSession() {
    if (sessionStorage.getItem("4gnetLogged") === "true") {
        document.getElementById("loginScreen").classList.add("hidden");
        document.getElementById("dashboardScreen").classList.remove("hidden");
        loadTable();
    }
}

function handleLoginKey(e) { if (e.key === "Enter") login(); }

function login() {
    const pass = document.getElementById("passwordInput").value;
    if (pass === SIFRE) {
        sessionStorage.setItem("4gnetLogged", "true");
        document.getElementById("loginScreen").classList.add("hidden");
        document.getElementById("dashboardScreen").classList.remove("hidden");
        loadTable();
    } else {
        document.getElementById("loginError").classList.remove("hidden");
    }
}

function logout() {
    sessionStorage.removeItem("4gnetLogged");
    location.reload();
}

// -- ARAYÜZ (TABLO) İŞLEMLERİ --
function loadTable(filterText = "") {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    // Verileri db.js'den çekiyoruz
    const records = DB.getRecords();

    const lowerFilter = filterText.toLowerCase();
    const filteredRecords = records.filter(r =>
        r.mahalle.toLowerCase().includes(lowerFilter) ||
        r.sokak.toLowerCase().includes(lowerFilter) ||
        r.apartman.toLowerCase().includes(lowerFilter) ||
        r.fiberDurum.toLowerCase().includes(lowerFilter)
    );

    document.getElementById("totalRecords").innerText = `Listelenen Kayıt: ${filteredRecords.length}`;

    if (filteredRecords.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-4 text-center text-slate-400">Veri bulunamadı.</td></tr>`;
        return;
    }

    filteredRecords.forEach((record) => {
        let fDurum = record.fiberDurum ? record.fiberDurum.toUpperCase() : "";
        let fiberCellClass = "py-1.5 px-3 font-medium";
        let rowBgClass = "bg-white hover:bg-slate-50";

        if (fDurum.includes("VAR") || fDurum.includes("AKTİF")) {
            fiberCellClass = "py-1.5 px-3 font-bold bg-green-100 text-green-800";
            rowBgClass = "bg-[#f1f8e9] hover:bg-[#dcedc8]";
        } else if (fDurum.includes("YOK")) {
            fiberCellClass = "py-1.5 px-3 font-bold bg-red-200 text-red-900";
            rowBgClass = "bg-red-50 hover:bg-red-100";
        }

        let kabloHtml = record.kabloSayisi;
        let kabloCellClass = "py-1.5 px-3";
        if (record.kabloDurumuRenk === "dikkat" && record.kabloSayisi !== "") {
            kabloHtml = `<span class="bg-red-600 text-white px-2 py-1 rounded font-bold inline-flex items-center gap-1 shadow-sm"><i class="fa-solid fa-triangle-exclamation"></i> ${record.kabloSayisi}</span>`;
        }

        const tr = document.createElement("tr");
        tr.className = `${rowBgClass} transition-colors`;
        tr.innerHTML = `
            <td class="py-1 px-2 text-center w-16">
                <button onclick="editData(${record.id})" class="text-blue-600 hover:text-blue-800 mx-1" title="Düzenle"><i class="fa-solid fa-pen"></i></button>
                <button onclick="deleteData(${record.id})" class="text-red-600 hover:text-red-800 mx-1" title="Sil"><i class="fa-solid fa-trash"></i></button>
            </td>
            <td class="py-1.5 px-3 font-semibold text-blue-800">${record.mahalle}</td>
            <td class="py-1.5 px-3">${record.sokak}</td>
            <td class="py-1.5 px-3">${record.apartman}</td>
            <td class="${fiberCellClass}">${record.fiberDurum}</td>
            <td class="${kabloCellClass}">${kabloHtml}</td>
        `;
        tbody.appendChild(tr);
    });
}

// -- FORM İŞLEMLERİ --
function saveData(e) {
    e.preventDefault();
    const id = document.getElementById("editId").value;
    const newData = {
        mahalle: document.getElementById("mahalle").value,
        sokak: document.getElementById("sokak").value,
        apartman: document.getElementById("apartman").value,
        fiberDurum: document.getElementById("fiberDurum").value,
        kabloSayisi: document.getElementById("kabloSayisi").value,
        kabloDurumuRenk: document.getElementById("kabloDurumuRenk").value
    };

    if (id) {
        // ID varsa db.js üzerinden güncelle
        DB.updateRecord(id, newData);
    } else {
        // ID yoksa db.js üzerinden yeni kayıt ekle
        DB.addRecord(newData);
    }

    resetForm();
    loadTable();
}

function deleteData(id) {
    if (confirm("Bu kaydı silmek istediğinize emin misiniz?")) {
        // db.js üzerinden sil
        DB.deleteRecord(id);
        loadTable();
    }
}

function editData(id) {
    const records = DB.getRecords();
    const r = records.find(r => r.id == id);
    if (r) {
        document.getElementById("editId").value = r.id;
        document.getElementById("mahalle").value = r.mahalle;
        document.getElementById("sokak").value = r.sokak;
        document.getElementById("apartman").value = r.apartman;
        document.getElementById("fiberDurum").value = r.fiberDurum;
        document.getElementById("kabloSayisi").value = r.kabloSayisi;
        document.getElementById("kabloDurumuRenk").value = r.kabloDurumuRenk || "normal";

        document.getElementById("formTitle").innerText = "Kaydı Düzenle";
        document.getElementById("submitBtnText").innerText = "Güncelle";
        document.getElementById("cancelBtn").classList.remove("hidden");
    }
}

function resetForm() {
    document.getElementById("dataForm").reset();
    document.getElementById("editId").value = "";
    document.getElementById("kabloDurumuRenk").value = "normal";
    document.getElementById("formTitle").innerText = "Yeni Kayıt Ekle";
    document.getElementById("submitBtnText").innerText = "Kaydet";
    document.getElementById("cancelBtn").classList.add("hidden");
}

function searchTable() {
    loadTable(document.getElementById("searchInput").value);
}

// Sayfa yüklendiğinde kontrol et
window.onload = checkSession;
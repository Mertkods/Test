// Veritabanı (Local Storage) Anahtarı
const DB_KEY = "4gnetV4Data";

// Sistem ilk açıldığında yüklenecek varsayılan veriler
const initData = [

];

// Veritabanı İşlemlerini Yöneten Obje
const DB = {
    // Tüm kayıtları getir
    getRecords: function () {
        let records = JSON.parse(localStorage.getItem(DB_KEY));
        if (!records) {
            records = initData;
            this.saveAll(records);
        }
        return records;
    },

    // Toplu kaydet
    saveAll: function (records) {
        localStorage.setItem(DB_KEY, JSON.stringify(records));
    },

    // Yeni kayıt ekle
    addRecord: function (newData) {
        const records = this.getRecords();
        records.push({ id: Date.now(), ...newData });
        this.saveAll(records);
    },

    // Var olan kaydı güncelle
    updateRecord: function (id, updatedData) {
        const records = this.getRecords();
        const index = records.findIndex(r => r.id == id);
        if (index !== -1) {
            records[index] = { id: Number(id), ...updatedData };
            this.saveAll(records);
        }
    },

    // Kayıt sil
    deleteRecord: function (id) {
        let records = this.getRecords();
        records = records.filter(r => r.id !== id);
        this.saveAll(records);
    }
};
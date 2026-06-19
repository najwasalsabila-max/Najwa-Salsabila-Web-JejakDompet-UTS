// State Data Aplikasi Finansial & Manajemen Akun
let appState = {
    activeUserIndex: 0, // Mengindikasikan akun keberapa yang sedang aktif
    editExpenseId: null, // Menyimpan ID data pengeluaran yang sedang di-edit (null jika sedang tambah baru)
    users: [
        { name: 'Anak Rantau'} // Akun default utama
    ],
    categories: [
        { id: 1, name: 'Makanan & Minuman', icon: 'bi-egg-fried' },
        { id: 2, name: 'Transportasi', icon: 'bi-bus-front' },
        { id: 3, name: 'Belanja', icon: 'bi-cart-fill' },
        { id: 5, name: 'Hiburan', icon: 'bi-film' },
        { id: 6, name: 'Lainnya', icon: 'bi-three-dots' },
    ],
    expenses: [], // Dikosongkan agar input awal bersih
    incomes: [],  // Dikosongkan agar input awal bersih
    notes: [],    // Dikosongkan agar input awal bersih
};

// Formatter Rupiah
function formatRupiah(num) {
    return 'Rp ' + parseInt(num).toLocaleString('id-ID');
}

// Formatter Tanggal Tabel (DD/MM)
function formatTanggalIndo(dateStr) {
    if (!dateStr) return '';
    const part = dateStr.split('-');
    return part.length === 3 ? `${part[2]}/${part[1]}` : dateStr;
}

// Inisialisasi Awal Aplikasi
document.addEventListener('DOMContentLoaded', function() {
    renderAllViews();
    setupEventHandlers();
});

// Listener Event Kontroler Form & Pengalihan Menu
function setupEventHandlers() {
    document.querySelectorAll('.trigger-tab-go').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-target-tab');
            const targetTabLink = document.getElementById(targetId);
            if(targetTabLink) {
                let tabInstance = bootstrap.Tab.getInstance(targetTabLink);
            if (!tabInstance) {
                tabInstance = new bootstrap.Tab(targetTabLink);
            }
            // Jalankan perpindahan halaman tab secara mulus
            tabInstance.show();
        }
    });
});

    // Form Event: MEMBUAT / MENDAFTARKAN AKUN PROFIL BARU
    document.getElementById('form-buat-akun').addEventListener('submit', function(e) {
        e.preventDefault();
        const namaBaru = document.getElementById('akun-nama').value;
        
        // Tambahkan akun ke dalam sistem
        appState.users.push({
            name: namaBaru,
        });

        // Set otomatis menjadi akun aktif yang baru dibuat
        appState.activeUserIndex = appState.users.length - 1;

        renderAllViews();
        bootstrap.Modal.getInstance(document.getElementById('modalBuatAkun')).hide();
        this.reset();
    });

    // Form Event: SIMPAN / UPDATE PENGELUARAN
    document.getElementById('form-pengeluaran').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const tanggalValue = document.getElementById('pengeluaran-tanggal').value;
        const deskripsiValue = document.getElementById('pengeluaran-deskripsi').value;
        const kategoriValue = document.getElementById('pengeluaran-kategori').value;
        const jumlahValue = parseInt(document.getElementById('pengeluaran-jumlah').value);

        if (appState.editExpenseId !== null) {
            // Jalur Edit Data: Update data yang sudah ada berdasarkan ID
            const index = appState.expenses.findIndex(item => item.id === appState.editExpenseId);
            if (index !== -1) {
                appState.expenses[index].date = tanggalValue;
                appState.expenses[index].desc = deskripsiValue;
                appState.expenses[index].category = kategoriValue;
                appState.expenses[index].amount = jumlahValue;
            }
            appState.editExpenseId = null; // Reset status edit
            
            const submitBtn = this.querySelector('button[type="submit"]');
            if(submitBtn) submitBtn.innerText = "Simpan Pengeluaran";
        } else {
            // Jalur Tambah Baru
            appState.expenses.unshift({
                id: Date.now(),
                date: tanggalValue,
                desc: deskripsiValue,
                category: kategoriValue,
                amount: jumlahValue
            });
        }
        
        renderAllViews();
        this.reset();
    });

    // Form Event: SIMPAN PEMASUKAN (Sudah Diperbaiki ID-nya)
    document.getElementById('form-pemasukan').addEventListener('submit', function(e) {
        e.preventDefault();
        appState.incomes.unshift({
            id: Date.now(),
            date: document.getElementById('pemasukan-tanggal').value,
            source: document.getElementById('pemasukan-sumber').value,
            desc: document.getElementById('pemasukan-deskripsi').value, // Menyesuaikan ID baru di HTML
            amount: parseInt(document.getElementById('pemasukan-jumlah').value)
        });
        renderAllViews();
        this.reset();
    });

    document.getElementById('form-kategori').addEventListener('submit', function(e) {
        e.preventDefault();
        appState.categories.push({
            id: Date.now(),
            name: document.getElementById('kategori-nama').value,
            icon: document.getElementById('kategori-ikon').value
        });
        renderAllViews();
        bootstrap.Modal.getInstance(document.getElementById('modalKategori')).hide();
        this.reset();
    });

    document.getElementById('form-catatan').addEventListener('submit', function(e) {
        e.preventDefault();
        appState.notes.unshift({
            id: Date.now(),
            title: document.getElementById('catatan-judul').value,
            content: document.getElementById('catatan-isi').value,
            date: new Date().toISOString().split('T')[0]
        });
        renderAllViews();
        bootstrap.Modal.getInstance(document.getElementById('modalCatatan')).hide();
        this.reset();
    });

    // Event Listener: TOMBOL KELUAR APLIKASI
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function(e) {
            e.preventDefault();
            const yakin = confirm("Apakah Anda yakin ingin keluar dari aplikasi?");
            if (yakin) {
                alert("Terima kasih telah menggunakan Web Jejak Dompet!");
                window.location.reload(); // Me-refresh halaman untuk mereset state ke awal
            }
        });
    }
}

// Fungsi Mengganti Akun Aktif
function switchUserAccount(index) {
    appState.activeUserIndex = index;
    renderAllViews();
}

// Fungsi Utama Sinkronisasi dan Render Komponen UI
function renderAllViews() {
    // 1. UPDATE KONTEN PROFIL & AKUN AKTIF
    const currentUser = appState.users[appState.activeUserIndex];
    document.getElementById('current-profile-name').innerText = `Hai, ${currentUser.name}!`;
    document.getElementById('active-user-title').innerText = currentUser.name;

    // Render ucapan selamat datang di halaman Home sesuai akun aktif
    const greetingBoxes = document.querySelectorAll('.user-greeting-name');
    greetingBoxes.forEach(el => el.innerText = currentUser.name);

    // Render daftar akun alternatif di dalam dropdown menu profil
    const otherAccList = document.getElementById('other-accounts-list');
    otherAccList.innerHTML = '';
    
    if (appState.users.length > 1) {
        appState.users.forEach((user, idx) => {
            if (idx !== appState.activeUserIndex) {
                otherAccList.innerHTML += `
                    <li>
                        <a class="dropdown-item py-2 account-switch-item text-muted" href="#" onclick="switchUserAccount(${idx})">
                            <i class="bi bi-arrow-repeat me-2"></i> Ganti ke: <strong>${user.name}</strong>
                        </a>
                    </li>`;
            }
        });
        otherAccList.innerHTML += `<li><hr class="dropdown-divider m-0"></li>`;
    }

    // 2. KALKULASI ARUS KEUANGAN
    const totalIncomes = appState.incomes.reduce((a, c) => a + c.amount, 0);
    const totalExpenses = appState.expenses.reduce((a, c) => a + c.amount, 0);
    const remainder = totalIncomes - totalExpenses;
    const dailyAverage = totalExpenses > 0 ? Math.round(totalExpenses / 30) : 0;

    // --- HOME VIEW RENDER ---
    document.getElementById('home-total-pemasukan').innerText = formatRupiah(totalIncomes);
    document.getElementById('home-total-pengeluaran').innerText = formatRupiah(totalExpenses);
    document.getElementById('home-sisa-uang').innerText = formatRupiah(remainder);
    document.getElementById('home-rata-hari').innerText = formatRupiah(dailyAverage);

    const homeKatList = document.getElementById('home-kategori-list'); homeKatList.innerHTML = '';
    appState.categories.forEach(c => {
        const sum = appState.expenses.filter(e => e.category === c.name).reduce((acc, curr) => acc + curr.amount, 0);
        homeKatList.innerHTML += `<div class="d-flex align-items-center py-2 border-bottom"><div class="bullet-circle me-3 d-flex align-items-center justify-content-center"><i class="bi ${c.icon} text-navy"></i></div><span class="flex-grow-1">${c.name}</span><span class="fw-bold text-secondary">${formatRupiah(sum)}</span></div>`;
    });

    const homeHariList = document.getElementById('home-pengeluaran-hari-list'); homeHariList.innerHTML = '';
    appState.expenses.slice(0, 4).forEach(e => {
        homeHariList.innerHTML += `<tr><td>${formatTanggalIndo(e.date)}</td><td class="fw-semibold text-navy">${e.desc}</td><td class="text-end fw-bold text-secondary">${formatRupiah(e.amount)}</td></tr>`;
    });

    const homeLastList = document.getElementById('home-pengeluaran-terakhir-list'); homeLastList.innerHTML = '';
    appState.expenses.slice(0, 3).forEach(e => {
        homeLastList.innerHTML += `<div class="d-flex justify-content-between align-items-center py-2 border-bottom"><span class="fw-medium text-navy">${e.desc}</span><span class="fw-bold text-secondary">${formatRupiah(e.amount)}</span></div>`;
    });

    if(appState.notes.length > 0) {
        document.getElementById('home-catatan-text').innerHTML = `<strong>${appState.notes[0].title}</strong><br>${appState.notes[0].content}`;
    } else {
        document.getElementById('home-catatan-text').innerText = "Belum ada catatan keuangan.";
    }

    const homeRiwayatPem = document.getElementById('home-riwayat-pemasukan-list'); homeRiwayatPem.innerHTML = '';
    appState.incomes.slice(0, 2).forEach(i => {
        homeRiwayatPem.innerHTML += `<div class="d-flex justify-content-between align-items-center py-1 border-bottom"><span>${i.source}</span><span class="fw-bold text-success">${formatRupiah(i.amount)}</span></div>`;
    });

    // --- PENGELUARAN VIEW RENDER ---
    const selectKat = document.getElementById('pengeluaran-kategori'); selectKat.innerHTML = '<option value="" disabled selected>Pilih kategori</option>';
    const badgesContainer = document.getElementById('pengeluaran-kategori-badges'); badgesContainer.innerHTML = '';
    
    appState.categories.forEach(c => {
        if(selectKat) selectKat.innerHTML += `<option value="${c.name}">${c.name}</option>`;
        if(badgesContainer) {
            badgesContainer.innerHTML += `
                <div class="cat-badge-item">
                    <div class="cat-badge-circle">
                        <i class="bi ${c.icon}"></i>
                    </div>
                    <div class="small fw-semibold text-muted" style="font-size:11px;">${c.name}</div>
                </div>`;
        }
    });

    const tExpBody = document.getElementById('tabel-pengeluaran-body'); tExpBody.innerHTML = '';
    appState.expenses.forEach(e => {
        tExpBody.innerHTML += `
            <tr>
                <td>${formatTanggalIndo(e.date)}</td>
                <td class="fw-medium">${e.desc}</td>
                <td><span class="badge bg-light text-dark border">${e.category}</span></td>
                <td class="fw-bold text-danger">${formatRupiah(e.amount)}</td>
                <td class="text-center">
                    <button class="btn btn-sm text-secondary me-1" onclick="editExp(${e.id})" title="Edit Transaksi">
                        <i class="bi bi-pencil-fill"></i>
                    </button>
                    <button class="btn btn-sm text-danger" onclick="deleteExp(${e.id})">
                        <i class="bi bi-trash-fill"></i>
                    </button>
                </td>
            </tr>`;
    });
    document.getElementById('tabel-total-pengeluaran').innerText = formatRupiah(totalExpenses);

    // --- PEMASUKAN VIEW RENDER ---
    const tIncBody = document.getElementById('tabel-pemasukan-body'); tIncBody.innerHTML = '';
    let maxIncome = 0;
    appState.incomes.forEach(i => {
        if(i.amount > maxIncome) maxIncome = i.amount;
        tIncBody.innerHTML += `<tr><td>${formatTanggalIndo(i.date)}</td><td class="fw-semibold text-navy">${i.source}</td><td>${i.desc || '-'}</td><td class="fw-bold text-success">${formatRupiah(i.amount)}</td><td class="text-center"><button class="btn btn-sm text-danger" onclick="deleteInc(${i.id})"><i class="bi bi-trash-fill"></i></button></td></tr>`;
    });
    document.getElementById('ringkasan-total-pemasukan').innerText = formatRupiah(totalIncomes);
    document.getElementById('ringkasan-tertinggi-pemasukan').innerText = formatRupiah(maxIncome);
    document.getElementById('ringkasan-rata-pemasukan').innerText = formatRupiah(totalIncomes > 0 ? Math.round(totalIncomes / 30) : 0);
    document.getElementById('ringkasan-transaksi-pemasukan').innerText = `${appState.incomes.length} Transaksi`;

    // --- KATEGORI VIEW RENDER ---
    const tKatBody = document.getElementById('tabel-kategori-body'); tKatBody.innerHTML = '';
    appState.categories.forEach((c, idx) => {
        tKatBody.innerHTML += `<tr><td>${idx+1}</td><td class="fw-semibold text-navy">${c.name}</td><td><i class="bi ${c.icon} fs-5 text-midnight"></i></td><td class="text-center"><button class="btn btn-sm text-danger" onclick="deleteCat(${c.id})"><i class="bi bi-trash-fill"></i></button></td></tr>`;
    });

    // --- CATATAN VIEW RENDER ---
    const gridNotes = document.getElementById('catatan-grid-container'); gridNotes.innerHTML = '';
    appState.notes.forEach(n => {
        gridNotes.innerHTML += `
            <div class="col-md-6">
                <div class="note-box h-100 d-flex flex-column justify-content-between">
                    <div>
                        <div class="d-flex justify-content-between">
                            <h6 class="note-title">${n.title}</h6>
                            <button class="btn btn-sm text-danger p-0" onclick="deleteNote(${n.id})"><i class="bi bi-trash3"></i></button>
                        </div>
                        <p class="note-body mt-2">${n.content}</p>
                    </div>
                    <div class="note-date mt-3"><i class="bi bi-calendar-event me-1"></i> Ditulis: ${formatTanggalIndo(n.date)}</div>
                </div>
            </div>`;
    });
}

// Fungsi Hapus Data Log
function deleteExp(id) { 
    if (appState.editExpenseId === id) {
        appState.editExpenseId = null;
        document.getElementById('form-pengeluaran').reset();
    }
    appState.expenses = appState.expenses.filter(e => e.id !== id); 
    renderAllViews(); 
}
function deleteInc(id) { appState.incomes = appState.incomes.filter(i => i.id !== id); renderAllViews(); }
function deleteCat(id) { appState.categories = appState.categories.filter(c => c.id !== id); renderAllViews(); }
function deleteNote(id) { appState.notes = appState.notes.filter(n => n.id !== id); renderAllViews(); }

// Fungsi Mengedit Data Pengeluaran (Memicu Aksi Pensil)
function editExp(id) {
    const exp = appState.expenses.find(e => e.id === id);
    
    if (exp) {
        appState.editExpenseId = id; // Kunci data ID yang akan diubah

        // Kembalikan isi data ke dalam form input
        document.getElementById('pengeluaran-tanggal').value = exp.date;
        document.getElementById('pengeluaran-deskripsi').value = exp.desc;
        document.getElementById('pengeluaran-kategori').value = exp.category;
        document.getElementById('pengeluaran-jumlah').value = exp.amount;
        
        // Ubah keterangan teks tombol submit utama
        const formEl = document.getElementById('form-pengeluaran');
        const submitBtn = formEl.querySelector('button[type="submit"]');
        if(submitBtn) submitBtn.innerText = "Update Pengeluaran";
        
        // Scroll halaman menuju form pengeluaran secara halus
        formEl.scrollIntoView({ behavior: 'smooth' });
    }
}
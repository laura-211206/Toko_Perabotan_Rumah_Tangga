
// KONEKSI SUPABASE
const SUPABASE_URL = "https://vsoofqwpvxemzlntflqs.supabase.co";
const SUPABASE_KEY = "sb_publishable_Ryg8Qfo1Y_a5hCxp2TB1iQ_u5_bgGDu";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Koneksi Supabase berhasil dimuat!");

// MENAMPILKAN STATISTIK DASHBOARD ADMIN
async function tampilkanStatistikDashboard() {

    // Menghitung jumlah produk
    const { count: jumlahProduk, error: errorProduk } =
        await supabaseClient
            .from("produk")
            .select("id_produk", { count: "exact", head: true });

    // Menghitung jumlah pelanggan
    const { count: jumlahPelanggan, error: errorPelanggan } =
        await supabaseClient
            .from("pelanggan")
            .select("id_pelanggan", { count: "exact", head: true });

    // Mengambil data transaksi
    const { data: transaksi, error: errorTransaksi } =
        await supabaseClient
            .from("transaksi")
            .select("total_harga, status_transaksi");

    if (errorProduk || errorPelanggan || errorTransaksi) {
        console.error("Gagal memuat statistik Dashboard:", {
            errorProduk,
            errorPelanggan,
            errorTransaksi
        });

        alert("Statistik Dashboard gagal dimuat. Periksa koneksi database dan izin akses.");
        return;
    }

    // Menghitung total transaksi
    const jumlahTransaksi = transaksi.length;

    // Menghitung penjualan dari transaksi yang sudah selesai
    let totalPenjualan = 0;

    transaksi.forEach(function(item) {
        if (item.status_transaksi === "Lunas") {
            totalPenjualan += Number(item.total_harga) || 0;
        }
    });

    // Menampilkan hasil ke kartu Dashboard
    document.getElementById("totalProduk").textContent =
        jumlahProduk ?? 0;

    document.getElementById("totalPelanggan").textContent =
        jumlahPelanggan ?? 0;

    document.getElementById("totalTransaksi").textContent =
        jumlahTransaksi;

    document.getElementById("totalPenjualan").textContent =
        totalPenjualan.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        });
}

// MENGATUR PERPINDAHAN TAMPILAN
function tampilkanHalaman(idHalaman) {
    const semuaHalaman = [
        "halamanLogin",
        "halamanRegister",
        "halamanAdmin",
        "halamanPelangganUtama"
    ];

    semuaHalaman.forEach(function(id) {
        const halaman = document.getElementById(id);

        if (halaman) {
            halaman.style.display = "none";
        }
    });

    const halamanTujuan = document.getElementById(idHalaman);

    if (halamanTujuan) {
        halamanTujuan.style.display = "block";
    }
}

 // NAVIGASI MENU ADMIN
const menuAdmin = document.querySelectorAll(".menu-admin");

menuAdmin.forEach(function(menu) {
    menu.addEventListener("click", function(event) {
        event.preventDefault();

        const halamanTujuan = this.dataset.halaman;

        const semuaKontenAdmin = [
            "dashboardAdmin",
            "halamanProduk",
            "halamanPelanggan",
            "halamanTransaksi",
            "halamanLaporan"
        ];

        semuaKontenAdmin.forEach(function(id) {
            document.getElementById(id).style.display = "none";
        });

        document.getElementById(halamanTujuan).style.display = "block";

        menuAdmin.forEach(function(item) {
            item.classList.remove("active");
        });

        this.classList.add("active");
        if (halamanTujuan === "dashboardAdmin") {
            tampilkanStatistikDashboard();
        }
        if (halamanTujuan === "halamanProduk") {
            tampilkanKategoriProduk();
            tampilkanDataProduk();
        }
        if (halamanTujuan === "halamanPelanggan") {
            tampilkanDataPelanggan();
        }
        if (halamanTujuan === "halamanTransaksi") {
            tampilkanDataTransaksi();
        }
        if (halamanTujuan === "halamanLaporan") {
            tampilkanLaporanPenjualan();
        }
    });
});

// MEMILIH ROLE ADMIN ATAU PELANGGAN
const roleButtons = document.querySelectorAll(".role-option");

roleButtons.forEach((button) => {
    button.addEventListener("click", function () {
        roleButtons.forEach((item) => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});

// MENGUJI KONEKSI DATABASE
async function tesKoneksiSupabase() {
    const { data, error } = await supabaseClient
        .from("kategori")
        .select("*")
        .limit(1);

    if (error) {
        console.log(
            "Database belum berhasil diakses:",
            error.message
        );
    } else {
        console.log("Database berhasil diakses!", data);
    }
}

tesKoneksiSupabase();

// PINDAH ANTARA LOGIN DAN REGISTRASI
const linkDaftar = document.getElementById("linkDaftar");
const linkLogin = document.getElementById("linkLogin");

if (linkDaftar) {
    linkDaftar.addEventListener("click", function(event) {
        event.preventDefault();
        tampilkanHalaman("halamanRegister");
    });
}

if (linkLogin) {
    linkLogin.addEventListener("click", function(event) {
        event.preventDefault();
        tampilkanHalaman("halamanLogin");
    });
}

// PENDAFTARAN AKUN PELANGGAN
const formRegister = document.getElementById("formRegister");

if (formRegister) {
    formRegister.addEventListener("submit", async function(event) {
        event.preventDefault();

        const nama = document.getElementById("nama").value.trim();
        const email = document.getElementById("email").value.trim();
        const noTelepon = document.getElementById("noTeleponRegister").value.trim();
        const alamat = document.getElementById("alamatRegister").value.trim();
        const password = document.getElementById("password").value;
        const konfirmasiPassword = document.getElementById("konfirmasiPassword").value;

        if (password !== konfirmasiPassword) {
            alert("Konfirmasi password tidak sama!");
            return;
        }

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    nama_lengkap: nama,
                    no_telepon: noTelepon,
                    alamat: alamat
                }
            }
        });

        if (error) {
            alert("Pendaftaran gagal: " + error.message);
            return;
        }

        
        alert("Pendaftaran berhasil! Silakan periksa email untuk konfirmasi akun jika diminta.");

        formRegister.reset();
        tampilkanHalaman("halamanLogin");

    });
}

// LOGIN ADMIN DAN PELANGGAN
const formLogin = document.getElementById("formLogin");

if (formLogin) {
    formLogin.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("emailLogin").value.trim();
        const password = document.getElementById("passwordLogin").value;

        const roleAktif = document.querySelector(".role-option.active");
        const roleDipilih = roleAktif.dataset.role;

        // LOGIN KE SUPABASE
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            alert("Login gagal: " + error.message);
            return;
        }

        // MENGAMBIL PROFIL PENGGUNA
        const { data: profil, error: errorProfil } = await supabaseClient
            .from("profil_pengguna")
            .select("nama_lengkap, role")
            .eq("id", data.user.id)
            .single();

        if (errorProfil || !profil) {
            await supabaseClient.auth.signOut();
            alert("Profil pengguna tidak ditemukan.");
            return;
        }

        // MEMERIKSA ROLE
        if (profil.role !== roleDipilih) {
            await supabaseClient.auth.signOut();
            alert("Role yang dipilih tidak sesuai dengan akun Anda.");
            return;
        }
        
        alert("Login berhasil! Selamat datang, " + profil.nama_lengkap);

        if (profil.role === "admin") {
            tampilkanHalaman("halamanAdmin");

            tampilkanStatistikDashboard();
        }
        else {
            tampilkanHalaman("halamanPelangganUtama");
            tampilkanProdukUnggulan();
            tampilkanKategoriPelanggan();
        }

    });
}

// MEMBUKA DAN MENUTUP FORM TAMBAH PRODUK
const btnTambahProduk = document.getElementById("btnTambahProduk");
const btnBatalProduk = document.getElementById("btnBatalProduk");
const formProduk = document.getElementById("formProduk");

if (btnTambahProduk && formProduk) {
    btnTambahProduk.addEventListener("click", function () {
        formProduk.style.display = "block";
        btnTambahProduk.style.display = "none";
    });
}

if (btnBatalProduk && formProduk) {
    btnBatalProduk.addEventListener("click", function () {
        formProduk.style.display = "none";

        if (btnTambahProduk) {
            btnTambahProduk.style.display = "inline-block";
        }
    });
}

// MENAMPILKAN KATEGORI DARI SUPABASE
async function tampilkanKategoriProduk() {
    const pilihanKategori = document.getElementById("kategoriProduk");

    if (!pilihanKategori) return;

    const { data, error } = await supabaseClient
        .from("kategori")
        .select("*")
        .order("id_kategori", { ascending: true });

    if (error) {
        console.error("Gagal mengambil kategori:", error.message);
        alert("Kategori gagal dimuat: " + error.message);
        return;
    }

    pilihanKategori.innerHTML = '<option value="">Pilih Kategori</option>';

    data.forEach(function (kategori) {
        const option = document.createElement("option");
        option.value = kategori.id_kategori;
        option.textContent = kategori.nama_kategori;
        pilihanKategori.appendChild(option);
    });
}

tampilkanKategoriProduk();


// MENYIMPAN PRODUK KE SUPABASE
const formTambahProduk = document.getElementById("formTambahProduk");

if (formTambahProduk) {
    formTambahProduk.addEventListener("submit", async function(event) {
        event.preventDefault();

        const namaProduk = document.getElementById("namaProduk").value.trim();
        const kategoriProduk = document.getElementById("kategoriProduk").value;
        const hargaProduk = Number(document.getElementById("hargaProduk").value);
        const stokProduk = Number(document.getElementById("stokProduk").value);
        const diskonProduk = Number(document.getElementById("diskonProduk").value);
        const deskripsiProduk = document.getElementById("deskripsiProduk").value.trim();
        const fotoProduk = document.getElementById("fotoProduk").value.trim();

        // Validasi diskon
        if (
            !Number.isInteger(diskonProduk) ||
            diskonProduk < 0 ||
            diskonProduk > 100
        ) {
            alert("Diskon harus berupa bilangan bulat antara 0 sampai 100!");
            return;
        }

        const dataProduk = {
            nama_produk: namaProduk,
            id_kategori: Number(kategoriProduk),
            harga: hargaProduk,
            stok: stokProduk,
            diskon_persen: diskonProduk,
            deskripsi: deskripsiProduk,
            foto_produk: fotoProduk || undefined
        };

        let hasil;

        if (window.idProdukDiedit) {
            hasil = await supabaseClient
                .from("produk")
                .update(dataProduk)
                .eq("id_produk", window.idProdukDiedit);
        } else {
            hasil = await supabaseClient
                .from("produk")
                .insert([dataProduk]);
        }

        if (hasil.error) {
            alert("Produk gagal disimpan: " + hasil.error.message);
            console.error(hasil.error);
            return;
        }

        alert(window.idProdukDiedit
            ? "Produk berhasil diperbarui!"
            : "Produk berhasil disimpan!");

        window.idProdukDiedit = null;

        formTambahProduk.reset();

        document.getElementById("formProduk").style.display = "none";
        document.getElementById("btnTambahProduk").style.display = "inline-block";

        tampilkanDataProduk();
    });
}

// MENAMPILKAN DATA PRODUK DARI SUPABASE
async function tampilkanDataProduk() {
    const daftarProduk = document.getElementById("daftarProduk");

    if (!daftarProduk) return;

    const { data, error } = await supabaseClient
        .from("produk")
        .select(`
            id_produk,
            nama_produk,
            harga,
            stok,
            kategori (
                nama_kategori
            )
        `)
        .order("id_produk", { ascending: true });

    if (error) {
        console.error("Gagal mengambil data produk:", error.message);
        daftarProduk.innerHTML = `
            <tr>
                <td colspan="6">Gagal memuat data produk.</td>
            </tr>
        `;
        return;
    }

    console.log("Data produk dari Supabase:", data);

    if (data.length === 0) {
        daftarProduk.innerHTML = `
            <tr>
                <td colspan="6">Belum ada produk.</td>
            </tr>
        `;
        return;
    }

    daftarProduk.innerHTML = "";

    data.forEach(function(produk, index) {
        const baris = document.createElement("tr");

        const namaKategori = produk.kategori
            ? produk.kategori.nama_kategori
            : "-";

        baris.innerHTML = `
            <td>${index + 1}</td>
            <td>${produk.nama_produk}</td>
            <td>${namaKategori}</td>
            <td>${Number(produk.harga).toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            })}</td>
            <td>${produk.stok}</td>
            <td>
                <button
                    class="btn-edit-produk"
                    data-id="${produk.id_produk}"
                    style="background-color: #A8B5A0; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; margin-right: 5px;">
                    Edit
                </button>

                <button
                    class="btn-hapus-produk"
                    data-id="${produk.id_produk}"
                    style="background-color: #E8A09A; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer;">
                    Hapus
                </button>
            </td>
        `;

        daftarProduk.appendChild(baris);

        // Tombol Edit
        const tombolEdit = baris.querySelector(".btn-edit-produk");

        tombolEdit.addEventListener("click", function() {
            const idProduk = this.dataset.id;
            editProduk(idProduk);
        });

        // Tombol Hapus
        const tombolHapus = baris.querySelector(".btn-hapus-produk");

        tombolHapus.addEventListener("click", function() {
            const idProduk = this.dataset.id;
            hapusProduk(idProduk);
        });

        tombolHapus.addEventListener("click", function() {
            const idProduk = this.dataset.id;
            hapusProduk(idProduk);
        });
    });
}

// MEMANGGIL FUNGSI SAAT HALAMAN PRODUK DIBUKA
tampilkanDataProduk();

// MEMERIKSA ROLE PENGGUNA YANG SEDANG LOGIN
async function periksaRoleAdmin() {
    const { data, error } = await supabaseClient.rpc("is_admin");

    if (error) {
        console.error("Gagal memeriksa role:", error.message);
        return;
    }

    console.log("Apakah pengguna adalah Admin?", data);
}

periksaRoleAdmin();

// MEMERIKSA SESI LOGIN SUPABASE
async function periksaSesiLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Gagal memeriksa sesi:", error.message);
        return;
    }

    if (!data.session) {
        console.log("Status sesi: BELUM LOGIN");
        return;
    }

    console.log("Status sesi: SUDAH LOGIN");
    console.log("Email pengguna:", data.session.user.email);
    console.log("ID pengguna:", data.session.user.id);
}

periksaSesiLogin();

// LOGOUT ADMIN DAN PELANGGAN
const btnLogoutAdmin = document.getElementById("btnLogoutAdmin");
const btnLogoutPelanggan = document.getElementById("btnLogoutPelanggan");

async function prosesLogout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Logout gagal: " + error.message);
        return;
    }

    tampilkanHalaman("halamanLogin");
    alert("Anda berhasil logout.");
}

if (btnLogoutAdmin) {
    btnLogoutAdmin.addEventListener("click", function(event) {
        event.preventDefault();
        prosesLogout();
    });
}

if (btnLogoutPelanggan) {
    btnLogoutPelanggan.addEventListener("click", function(event) {
        event.preventDefault();
        prosesLogout();
    });
}
// FUNGSI HAPUS PRODUK
async function hapusProduk(id) {
    const konfirmasi = confirm("Apakah Anda yakin ingin menghapus produk ini?");

    if (!konfirmasi) return;

    const { error } = await supabaseClient
        .from("produk")
        .delete()
        .eq("id_produk", id);

    if (error) {
        alert("Gagal menghapus produk: " + error.message);
        return;
    }

    alert("Produk berhasil dihapus!");
    tampilkanDataProduk();
}
// FUNGSI MENGAMBIL DATA PRODUK UNTUK DIEDIT
async function editProduk(id) {
    const { data, error } = await supabaseClient
        .from("produk")
        .select("*")
        .eq("id_produk", id)
        .single();

    if (error) {
        alert("Gagal mengambil data produk: " + error.message);
        return;
    }

    document.getElementById("namaProduk").value = data.nama_produk;
    document.getElementById("kategoriProduk").value = data.id_kategori;
    document.getElementById("hargaProduk").value = data.harga;
    document.getElementById("diskonProduk").value =
    data.diskon_persen ?? 0;
    document.getElementById("stokProduk").value = data.stok;
    document.getElementById("deskripsiProduk").value = data.deskripsi || "";
    document.getElementById("fotoProduk").value = data.foto_produk || "";

    document.getElementById("formProduk").style.display = "block";

    window.idProdukDiedit = id;
}

// MENAMPILKAN DATA PELANGGAN
async function tampilkanDataPelanggan() {
    const daftarPelanggan = document.getElementById("daftarPelanggan");

    if (!daftarPelanggan) return;

    const { data, error } = await supabaseClient
        .from("pelanggan")
        .select("*")
        .order("id_pelanggan", { ascending: true });

    if (error) {
        console.error("Gagal mengambil data pelanggan:", error.message);

        daftarPelanggan.innerHTML = `
            <tr>
                <td colspan="5">Gagal memuat data pelanggan.</td>
            </tr>
        `;
        return;
    }

    if (data.length === 0) {
        daftarPelanggan.innerHTML = `
            <tr>
                <td colspan="5">Belum ada pelanggan.</td>
            </tr>
        `;
        return;
    }

    daftarPelanggan.innerHTML = "";

    data.forEach(function(pelanggan, index) {
        const baris = document.createElement("tr");

        baris.innerHTML = `
            <td>${index + 1}</td>
            <td>${pelanggan.nama_pelanggan || "-"}</td>
            <td>${pelanggan.email || "-"}</td>
            <td>${pelanggan.no_telepon || "-"}</td>
            <td>${pelanggan.alamat || "-"}</td>
            <td>
                <button class="btn-edit-pelanggan" onclick="formEditPelanggan(${pelanggan.id_pelanggan})">
                    Edit
                </button>

                <button class="btn-hapus-pelanggan" onclick="hapusPelanggan(${pelanggan.id_pelanggan})">
                    Hapus
                </button>
            </td>
        `;

        daftarPelanggan.appendChild(baris);
    });
}
// FORM EDIT DATA PELANGGAN
async function formEditPelanggan(id) {

    const { data, error } = await supabaseClient
        .from("pelanggan")
        .select("*")
        .eq("id_pelanggan", id)
        .single();

    if (error) {
        alert("Gagal mengambil data pelanggan.");
        console.error(error);
        return;
    }

    const namaBaru = prompt(
        "Masukkan nama pelanggan:",
        data.nama_pelanggan
    );

    if (namaBaru === null) return;

    const teleponBaru = prompt(
        "Masukkan nomor telepon:",
        data.no_telepon || ""
    );

    if (teleponBaru === null) return;

    const alamatBaru = prompt(
        "Masukkan alamat:",
        data.alamat || ""
    );

    if (alamatBaru === null) return;

    const { error: errorUpdate } = await supabaseClient
        .from("pelanggan")
        .update({
            nama_pelanggan: namaBaru,
            no_telepon: teleponBaru,
            alamat: alamatBaru
        })
        .eq("id_pelanggan", id);

    if (errorUpdate) {
        alert("Gagal mengubah data pelanggan.");
        console.error(errorUpdate);
        return;
    }

    alert("Data pelanggan berhasil diperbarui!");

    tampilkanDataPelanggan();
}
// HAPUS DATA PELANGGAN
async function hapusPelanggan(id) {

    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus pelanggan ini?"
    );

    if (!konfirmasi) return;

    const { error } = await supabaseClient
        .from("pelanggan")
        .delete()
        .eq("id_pelanggan", id);

    if (error) {
        console.error("Gagal menghapus pelanggan:", error);

        alert(
            "Data pelanggan gagal dihapus. Pelanggan mungkin masih memiliki riwayat transaksi."
        );
        return;
    }

    alert("Data pelanggan berhasil dihapus!");

    tampilkanDataPelanggan();
}

// MENAMPILKAN DATA TRANSAKSI
async function tampilkanDataTransaksi() {
    const daftarTransaksi = document.getElementById("daftarTransaksi");

    if (!daftarTransaksi) return;

    const { data, error } = await supabaseClient
        .from("transaksi")
        .select(`
            id_transaksi,
            tanggal_transaksi,
            total_harga,
            status_transaksi,
            metode_pembayaran,
            bukti_pembayaran,
            pelanggan (
                nama_pelanggan
            )
        `)
        .order("id_transaksi", { ascending: false });

    if (error) {
        console.error("Gagal mengambil data transaksi:", error.message);

        daftarTransaksi.innerHTML = `
            <tr>
                <td colspan="9">Gagal memuat data transaksi.</td>
            </tr>
        `;
        return;
    }

    if (data.length === 0) {
        daftarTransaksi.innerHTML = `
            <tr>
                <td colspan="9">Belum ada transaksi.</td>
            </tr>
        `;
        return;
    }

    daftarTransaksi.innerHTML = "";

    data.forEach(function(transaksi, index) {
        const baris = document.createElement("tr");

        const tanggal = new Date(transaksi.tanggal_transaksi)
            .toLocaleDateString("id-ID");

        const namaPelanggan = transaksi.pelanggan
            ? transaksi.pelanggan.nama_pelanggan
            : "-";

        const totalHarga = Number(transaksi.total_harga)
            .toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            });

        let tombolBukti = "-";

        if (transaksi.metode_pembayaran === "Transfer Bank") {
            tombolBukti = transaksi.bukti_pembayaran
                ? `<a href="${transaksi.bukti_pembayaran}" target="_blank">
                       Lihat Bukti
                   </a>`
                : "Belum diunggah";
        }

        baris.innerHTML = `
            <td>${index + 1}</td>
            <td>${transaksi.id_transaksi}</td>
            <td>${tanggal}</td>
            <td>${namaPelanggan}</td>
            <td>${totalHarga}</td>
            <td>${transaksi.metode_pembayaran || "-"}</td>
            <td>${tombolBukti}</td>
            <td>${transaksi.status_transaksi}</td>
            <td>
                <button onclick="lihatDetailTransaksi(${transaksi.id_transaksi})">
                    Detail
                </button>

                ${
                    transaksi.metode_pembayaran === "Transfer Bank" &&
                    transaksi.status_transaksi === "Menunggu Pembayaran" &&
                    transaksi.bukti_pembayaran
                    ? `
                        <button onclick="verifikasiPembayaran(${transaksi.id_transaksi}, 'Lunas')">
                            Konfirmasi Pembayaran
                        </button>

                        <button onclick="verifikasiPembayaran(${transaksi.id_transaksi}, 'Pembayaran Ditolak')">
                            Tolak
                        </button>
                    `
                    : ""
                }
            </td>
        `;

        daftarTransaksi.appendChild(baris);
    });
}


// MENAMPILKAN LAPORAN PENJUALAN
async function tampilkanLaporanPenjualan() {

    const daftarLaporan = document.getElementById("daftarLaporan");

    if (!daftarLaporan) return;

    const { data, error } = await supabaseClient
        .from("transaksi")
        .select(`
            id_transaksi,
            tanggal_transaksi,
            total_harga,
            status_transaksi,
            pelanggan (
                nama_pelanggan
            )
        `)
        .order("id_transaksi", { ascending: false });

    if (error) {
        console.error("Gagal mengambil laporan:", error.message);
        daftarLaporan.innerHTML = `
            <tr><td colspan="6">Gagal memuat laporan.</td></tr>
        `;
        return;
    }

    let totalPendapatan = 0;

    daftarLaporan.innerHTML = "";

    if (data.length === 0) {
        daftarLaporan.innerHTML = `
            <tr><td colspan="6">Belum ada data penjualan.</td></tr>
        `;
    }

    data.forEach(function(transaksi, index) {

        const tanggal = new Date(transaksi.tanggal_transaksi)
            .toLocaleDateString("id-ID");

        const namaPelanggan = transaksi.pelanggan
            ? transaksi.pelanggan.nama_pelanggan
            : "-";

        const total = Number(transaksi.total_harga) || 0;

        if (transaksi.status_transaksi === "Lunas") {
            totalPendapatan += total;
        }

        const baris = document.createElement("tr");

        baris.innerHTML = `
            <td>${index + 1}</td>
            <td>${transaksi.id_transaksi}</td>
            <td>${tanggal}</td>
            <td>${namaPelanggan}</td>
            <td>${total.toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            })}</td>
            <td>${transaksi.status_transaksi || "-"}</td>
        `;

        daftarLaporan.appendChild(baris);
    });

    document.getElementById("totalTransaksiLaporan").textContent = data.length;

        const { data: detail, error: errorDetail } = await supabaseClient
        .from("detail_transaksi")
        .select("jumlah");

    if (errorDetail) {
        console.error("Gagal mengambil jumlah produk:", errorDetail.message);
        document.getElementById("totalProdukTerjual").textContent = "0";
    } else {
        const jumlahProduk = detail.reduce(function(total, item) {
            return total + Number(item.jumlah || 0);
        }, 0);

        document.getElementById("totalProdukTerjual").textContent = jumlahProduk;
    }
    document.getElementById("totalPendapatan").textContent =
        totalPendapatan.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        });
}

// MENAMPILKAN PRODUK UNTUK PELANGGAN
async function tampilkanProdukPelanggan(idTempat = "daftarProdukPelanggan") {

    const daftarProduk = document.getElementById(idTempat);

    if (!daftarProduk) return;

    const { data, error } = await supabaseClient
        .from("produk")
        .select(`
            id_produk,
            nama_produk,
            harga,
            diskon_persen,
            stok,
            foto_produk,
            kategori (
                nama_kategori
            )
        `)
        .gt("stok", 0)
        .order("id_produk", { ascending: true });

    if (error) {
        console.error("Gagal mengambil produk:", error.message);
        daftarProduk.innerHTML = "<p>Gagal memuat produk.</p>";
        return;
    }

    if (data.length === 0) {
        daftarProduk.innerHTML = "<p>Belum ada produk tersedia.</p>";
        return;
    }

    daftarProduk.innerHTML = "";

   data.forEach(function(produk) {

    const hargaAsli = Number(produk.harga) || 0;
    const diskon = Number(produk.diskon_persen) || 0;
    const hargaDiskon = Math.round(
        hargaAsli * (100 - diskon) / 100
    );

    const kartu = document.createElement("div");
    kartu.className = "produk-card";

        kartu.innerHTML = `
            <div class="produk-gambar">
                ${
                    produk.foto_produk
                    ? `<img src="${produk.foto_produk}" alt="${produk.nama_produk}">`
                    : `<div class="gambar-kosong">Tidak ada foto</div>`
                }

                ${
                    diskon > 0
                    ? `<span class="label-diskon">${diskon}% OFF</span>`
                    : ""
                }
            </div>
            <h3>${produk.nama_produk}</h3>

            <p>${produk.kategori?.nama_kategori || "-"}</p>

            ${
    diskon > 0
    ? `
        <p style="text-decoration: line-through; color: #888;">
            ${hargaAsli.toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            })}
        </p>

        <h4 style="color: #3F4A3C;">
                    ${hargaDiskon.toLocaleString("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        maximumFractionDigits: 0
                    })}
                </h4>
            `
            : `
                <h4>
                    ${hargaAsli.toLocaleString("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        maximumFractionDigits: 0
                    })}
                </h4>
            `
        }

            <p>Stok: ${produk.stok}</p>
                        <button class="btn-keranjang"
                onclick="tambahKeKeranjang(${produk.id_produk})">
                Masukkan Keranjang
            </button>

            <button class="btn-beli-sekarang"
                onclick="beliSekarang(${produk.id_produk})">
                Beli Sekarang
            </button>
        `;

        daftarProduk.appendChild(kartu);
    });
}

// MENAMPILKAN PRODUK UNGGULAN DI BERANDA PELANGGAN
async function tampilkanProdukUnggulan() {
    console.log("Fungsi produk unggulan dijalankan!");

    const daftarProduk = document.getElementById("daftarProdukUnggulan");

    if (!daftarProduk) return;

    const { data, error } = await supabaseClient
        .from("produk")
        .select(`
            id_produk,
            nama_produk,
            harga,
            diskon_persen,
            stok,
            foto_produk,
            kategori (
                nama_kategori
            )
        `)
        .gt("stok", 0)
        .order("id_produk", { ascending: true })
        .limit(4);

    if (error) {
        console.error("Gagal memuat produk unggulan:", error.message);
        daftarProduk.innerHTML = "<p>Produk unggulan gagal dimuat.</p>";
        return;
    }

    if (!data || data.length === 0) {
        daftarProduk.innerHTML = "<p>Belum ada produk tersedia.</p>";
        return;
    }

    daftarProduk.innerHTML = "";

    data.forEach(function(produk) {

        const hargaAsli = Number(produk.harga) || 0;
        const diskon = Number(produk.diskon_persen) || 0;
        const hargaDiskon = Math.round(
            hargaAsli * (100 - diskon) / 100
        );

        const kartu = document.createElement("div");
        kartu.className = "produk-card";

        kartu.innerHTML = `
            <div class="produk-gambar">
                ${
                    produk.foto_produk
                    ? `<img src="${produk.foto_produk}" alt="${produk.nama_produk}">`
                    : `<div class="gambar-kosong">Tidak ada foto</div>`
                }

                ${
                    diskon > 0
                    ? `<span class="label-diskon">${diskon}% OFF</span>`
                    : ""
                }
            </div>

            <h3>${produk.nama_produk}</h3>
            <p>${produk.kategori?.nama_kategori || "-"}</p>

            ${
                diskon > 0
                ? `
                    <p style="text-decoration: line-through; color: #888;">
                        ${hargaAsli.toLocaleString("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0
                        })}
                    </p>
                    <h4>
                        ${hargaDiskon.toLocaleString("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0
                        })}
                    </h4>
                `
                : `
                    <h4>
                        ${hargaAsli.toLocaleString("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0
                        })}
                    </h4>
                `
            }
        `;

        daftarProduk.appendChild(kartu);
    });
}

// MENAMPILKAN KATEGORI DI BERANDA PELANGGAN
async function tampilkanKategoriPelanggan() {

    const daftarKategori = document.getElementById("daftarKategoriPelanggan");

    if (!daftarKategori) return;

    const { data, error } = await supabaseClient
        .from("kategori")
        .select("id_kategori, nama_kategori, deskripsi")
        .order("id_kategori", { ascending: true });

    if (error) {
        console.error("Gagal memuat kategori:", error.message);
        daftarKategori.innerHTML = "<p>Kategori gagal dimuat.</p>";
        return;
    }

    if (!data || data.length === 0) {
        daftarKategori.innerHTML = "<p>Belum ada kategori.</p>";
        return;
    }

    daftarKategori.innerHTML = "";

    data.forEach(function(kategori) {

        const kartu = document.createElement("div");
        kartu.className = "kategori-card";

        kartu.innerHTML = `
            <div class="kategori-icon">🪑</div>
            <h3>${kategori.nama_kategori}</h3>
            <p>${kategori.deskripsi || ""}</p>
        `;

        daftarKategori.appendChild(kartu);
    });
}

// FITUR LUPA PASSWORD
const tombolLupaPassword = document.querySelector(".forgot-password");

if (tombolLupaPassword) {
    tombolLupaPassword.addEventListener("click", async function(event) {
        event.preventDefault();

        const email = document.getElementById("emailLogin").value.trim();

        if (!email) {
            alert("Masukkan email terlebih dahulu!");
            document.getElementById("emailLogin").focus();
            return;
        }

        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin
        });

        if (error) {
            alert("Gagal mengirim email pemulihan: " + error.message);
        } else {
            alert("Link untuk mengatur ulang password berhasil dikirim. Periksa email Anda.");
        }
    });
}

// DATA KERANJANG BELANJA
let keranjangBelanja = [];

// MENAMBAHKAN PRODUK KE KERANJANG
async function tambahKeKeranjang(idProduk) {

    const { data: produk, error } = await supabaseClient
        .from("produk")
        .select("id_produk, nama_produk, harga, diskon_persen, stok")
        .eq("id_produk", idProduk)
        .single();

    if (error) {
        alert("Gagal mengambil data produk.");
        console.error(error.message);
        return;
    }

    const produkAda = keranjangBelanja.find(function(item) {
        return item.id_produk === idProduk;
    });

    if (produkAda) {
        if (produkAda.jumlah >= produk.stok) {
            alert("Jumlah produk melebihi stok yang tersedia.");
            return;
        }

        produkAda.jumlah++;
    } else {
        const hargaAsli = Number(produk.harga) || 0;
        const diskon = Number(produk.diskon_persen) || 0;

        const hargaDiskon = Math.round(
            hargaAsli * (100 - diskon) / 100
        );

        keranjangBelanja.push({
            id_produk: produk.id_produk,
            nama_produk: produk.nama_produk,
            harga_asli: hargaAsli,
            diskon_persen: diskon,
            harga: hargaDiskon,
            jumlah: 1
        });
    }

    alert(produk.nama_produk + " berhasil ditambahkan ke keranjang!");
}

// MENAMPILKAN ISI KERANJANG
function tampilkanKeranjang() {

    const daftarKeranjang = document.getElementById("daftarKeranjang");
    const totalKeranjang = document.getElementById("totalKeranjang");

    if (!daftarKeranjang || !totalKeranjang) return;

    daftarKeranjang.innerHTML = "";

    let total = 0;

    if (keranjangBelanja.length === 0) {
        daftarKeranjang.innerHTML = `
            <tr>
                <td colspan="6">Keranjang masih kosong.</td>
            </tr>
        `;
    }

    keranjangBelanja.forEach(function(item, index) {

        const subtotal = item.harga * item.jumlah;
        total += subtotal;

        const baris = document.createElement("tr");

        baris.innerHTML = `
            <td>${index + 1}</td>

            <td>${item.nama_produk}</td>

            <td>
                ${
                    item.diskon_persen > 0
                    ? `
                        <span style="text-decoration: line-through; color: #888;">
                            ${item.harga_asli.toLocaleString("id-ID")}
                        </span>
                        <br>
                        <strong style="color: #3F4A3C;">
                            ${item.harga.toLocaleString("id-ID")}
                        </strong>
                        <br>
                        <small style="color: #E8A09A;">
                            Diskon ${item.diskon_persen}%
                        </small>
                    `
                    : item.harga.toLocaleString("id-ID")
                }
            </td>

            <td>${item.jumlah}</td>

            <td>${subtotal.toLocaleString("id-ID")}</td>

            <td>Menunggu Checkout</td>

            <td>
                <button onclick="hapusDariKeranjang(${item.id_produk})">
                    Hapus
                </button>
            </td>
        `;

        daftarKeranjang.appendChild(baris);
    });

    totalKeranjang.textContent = "Total: " +
        total.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        });
}

// MENGHAPUS PRODUK DARI KERANJANG
function hapusDariKeranjang(idProduk) {

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin menghapus produk ini dari keranjang?"
    );

    if (!konfirmasi) return;

    keranjangBelanja = keranjangBelanja.filter(function(item) {
        return item.id_produk !== idProduk;
    });

    tampilkanKeranjang();

    alert("Produk berhasil dihapus dari keranjang.");
}

// MEMBUKA HALAMAN KERANJANG
const menuKeranjang = document.getElementById("menuKeranjang");

if (menuKeranjang) {
    menuKeranjang.addEventListener("click", function(event) {
        event.preventDefault();

        document.getElementById("halamanPelangganUtama").style.display = "none";
        document.getElementById("halamanKeranjang").style.display = "block";

        tampilkanKeranjang();
    });
}

// KEMBALI KE HALAMAN PELANGGAN
const btnKembaliBelanja = document.getElementById("btnKembaliBelanja");

if (btnKembaliBelanja) {
    btnKembaliBelanja.addEventListener("click", function() {

        document.getElementById("halamanKeranjang").style.display = "none";

        document.getElementById("halamanPelangganUtama").style.display = "block";

        tampilkanProdukPelanggan();
    });
}

// TOMBOL CHECKOUT
const btnCheckout = document.getElementById("btnCheckout");

if (btnCheckout) {
    btnCheckout.addEventListener("click", function() {
        prosesCheckout();
    });
}

// PROSES CHECKOUT
async function prosesCheckout() {

    if (keranjangBelanja.length === 0) {
        alert("Keranjang belanja masih kosong!");
        return;
    }

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin menyelesaikan pembelian?"
    );

    if (!konfirmasi) return;

    const daftarBarang = keranjangBelanja.map(function(item) {
        return {
            id_produk: item.id_produk,
            jumlah: item.jumlah
        };
    });

    const metodePembayaran = document.querySelector(
        'input[name="metodePembayaran"]:checked'
    ).value;
    console.log("Metode pembayaran dipilih:", metodePembayaran);
    console.log("Data yang dikirim:", {
        p_items: daftarBarang,
        p_metode_pembayaran: metodePembayaran
    });

    const { data, error } = await supabaseClient.rpc(
        "buat_transaksi",
        {
            p_items: daftarBarang,
            p_metode_pembayaran: metodePembayaran
        }
    );

    if (error) {
        console.error("Checkout gagal:", error.message);
        alert("Checkout gagal: " + error.message);
        return;
    }

    keranjangBelanja = [];

    tampilkanKeranjang();

    alert("Pesanan berhasil dibuat!");

    document.getElementById("halamanKeranjang").style.display = "none";
    document.getElementById("halamanPelangganUtama").style.display = "block";

}
async function beliSekarang(idProduk) {

    const { data: produk, error } = await supabaseClient
        .from("produk")
        .select("id_produk, nama_produk, harga, diskon_persen, stok")
        .eq("id_produk", idProduk)
        .single();

    if (error) {
        alert("Gagal mengambil data produk.");
        console.error(error.message);
        return;
    }

    if (produk.stok < 1) {
        alert("Stok produk habis.");
        return;
    }

    const hargaAsli = Number(produk.harga) || 0;
    const diskon = Number(produk.diskon_persen) || 0;

    const hargaDiskon = Math.round(
        hargaAsli * (100 - diskon) / 100
    );

    const konfirmasi = confirm(
        "Beli " + produk.nama_produk +
        " dengan harga " +
        hargaDiskon.toLocaleString("id-ID") +
        "?"
    );

    if (!konfirmasi) return;

    const daftarBarang = [
        {
            id_produk: produk.id_produk,
            jumlah: 1
        }
    ];

    const pilihanMetode = document.querySelector(
        'input[name="metodePembayaran"]:checked'
    );

    if (!pilihanMetode) {
        alert("Silakan pilih metode pembayaran terlebih dahulu.");
        return;
    }

    const { data, error: errorCheckout } = await supabaseClient.rpc(
        "buat_transaksi",
        {
            p_items: daftarBarang,
            p_metode_pembayaran: pilihanMetode.value
        }
    );

    if (errorCheckout) {
        console.error("Checkout gagal:", errorCheckout.message);
        alert("Checkout gagal: " + errorCheckout.message);
        return;
    }

    alert("Pembelian berhasil! ID Transaksi: " + data);

    tampilkanProdukPelanggan();
}
// MENAMPILKAN PESANAN SAYA
async function tampilkanPesananSaya() {

    const daftarPesanan = document.getElementById("daftarPesananSaya");

    daftarPesanan.innerHTML = `
        <tr>
            <td colspan="8">Memuat pesanan...</td>
        </tr>
    `;

    const { data: userData } = await supabaseClient.auth.getUser();
    const user = userData.user;

    if (!user) return;

    const { data: pelanggan, error: errorPelanggan } =
        await supabaseClient
            .from("pelanggan")
            .select("id_pelanggan")
            .eq("user_id", user.id)
            .single();

    if (errorPelanggan) {
        console.error(errorPelanggan.message);
        daftarPesanan.innerHTML = `
            <tr><td colspan="8">Gagal mengambil data pelanggan.</td></tr>
        `;
        return;
    }

    const { data, error } = await supabaseClient
        .from("transaksi")
        .select("*")
        .eq("id_pelanggan", pelanggan.id_pelanggan)
        .order("tanggal_transaksi", { ascending: false });

    if (error) {
        console.error(error.message);
        daftarPesanan.innerHTML = `
            <tr><td colspan="8">Gagal memuat pesanan.</td></tr>
        `;
        return;
    }

    if (!data || data.length === 0) {
        daftarPesanan.innerHTML = `
            <tr><td colspan="8">Belum ada pesanan.</td></tr>
        `;
        return;
    }

    daftarPesanan.innerHTML = "";

    data.forEach(function(pesanan, index) {

        let bukti = "Tidak diperlukan";

        if (pesanan.metode_pembayaran === "Transfer Bank") {
            bukti = pesanan.bukti_pembayaran
                ? `<a href="${pesanan.bukti_pembayaran}" target="_blank">Lihat Bukti</a>`
                : `
                    <input
                        type="file"
                        class="inputBuktiPembayaran"
                        data-id="${pesanan.id_transaksi}"
                        accept="image/*"
                    >
                `;
        }
        
            let aksi = `
                <button onclick="lihatDetailPesanan(${pesanan.id_transaksi})">
                    Detail
                </button>
            `;

            if (pesanan.status_transaksi === "Menunggu Pembayaran") {
                aksi += `
                    <button onclick="batalkanPesanan(${pesanan.id_transaksi})">
                        Batalkan Pesanan
                    </button>
                `;
            }

        const baris = document.createElement("tr");

        baris.innerHTML = `
            <td>${index + 1}</td>
            <td>${pesanan.id_transaksi}</td>
            <td>${new Date(pesanan.tanggal_transaksi).toLocaleDateString("id-ID")}</td>
            <td>${Number(pesanan.total_harga).toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            })}</td>
            <td>${pesanan.metode_pembayaran || "-"}</td>  
            <td>
                <span class="status-pesanan status-${(pesanan.status_transaksi || "lainnya").toLowerCase().replace(/\s+/g, "-")}">
                    ${pesanan.status_transaksi || "-"}
                </span>
            </td>
            <td>${bukti}</td>
            <td>${aksi}</td>
        `;

        daftarPesanan.appendChild(baris);
    });
}


 // MEMBUKA HALAMAN PESANAN SAYA
const menuPesananSaya = document.getElementById("menuPesananSaya");

if (menuPesananSaya) {
    menuPesananSaya.addEventListener("click", function(event) {
        event.preventDefault();

        document.getElementById("halamanPelangganUtama").style.display = "none";
        document.getElementById("halamanKeranjang").style.display = "none";
        document.getElementById("halamanPesananSaya").style.display = "block";

        tampilkanPesananSaya();
    });
}

// KEMBALI DARI HALAMAN PESANAN
const btnKembaliDariPesanan = document.getElementById("btnKembaliDariPesanan");

if (btnKembaliDariPesanan) {
    btnKembaliDariPesanan.addEventListener("click", function() {
        document.getElementById("halamanPesananSaya").style.display = "none";
        document.getElementById("halamanPelangganUtama").style.display = "block";

        tampilkanProdukPelanggan();
    });
}

// MENAMPILKAN PROFIL PELANGGAN
async function tampilkanProfilSaya() {

    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        alert("Silakan login kembali.");
        return;
    }

    const { data, error } = await supabaseClient
        .from("pelanggan")
        .select("nama_pelanggan, email, no_telepon, alamat")
        .eq("user_id", userData.user.id)
        .single();

    if (error) {
        console.error("Gagal mengambil profil:", error.message);
        alert("Gagal mengambil data profil.");
        return;
    }

    document.getElementById("profilNama").textContent =
        data.nama_pelanggan || "-";

    document.getElementById("profilEmail").textContent =
        data.email || "-";

    document.getElementById("profilTelepon").textContent =
        data.no_telepon || "-";

    document.getElementById("profilAlamat").textContent =
        data.alamat || "-";
}

 // MEMBUKA HALAMAN PROFIL SAYA
const menuProfilSaya = document.getElementById("menuProfilSaya");

if (menuProfilSaya) {
    menuProfilSaya.addEventListener("click", function(event) {
        event.preventDefault();

        document.getElementById("halamanPelangganUtama").style.display = "none";
        document.getElementById("halamanKeranjang").style.display = "none";
        document.getElementById("halamanPesananSaya").style.display = "none";
        document.getElementById("halamanProfilSaya").style.display = "block";

        tampilkanProfilSaya();
    });
}

// KEMBALI DARI HALAMAN PROFIL
const btnKembaliDariProfil = document.getElementById("btnKembaliDariProfil");

if (btnKembaliDariProfil) {
    btnKembaliDariProfil.addEventListener("click", function() {
        document.getElementById("halamanProfilSaya").style.display = "none";
        document.getElementById("halamanPelangganUtama").style.display = "block";

        tampilkanProdukPelanggan();
    });
}

 // KEMBALI KE BERANDA PELANGGAN
const menuBerandaPelanggan = document.getElementById("menuBerandaPelanggan");

if (menuBerandaPelanggan) {
    menuBerandaPelanggan.addEventListener("click", function(event) {
        event.preventDefault();

        document.getElementById("halamanKeranjang").style.display = "none";
        document.getElementById("halamanPesananSaya").style.display = "none";
        document.getElementById("halamanProfilSaya").style.display = "none";
        document.getElementById("halamanPelangganUtama").style.display = "block";

        tampilkanProdukPelanggan();
    });
}


 // MEMBUKA HALAMAN SEMUA PRODUK
const menuSemuaProduk = document.getElementById("menuSemuaProduk");

if (menuSemuaProduk) {
    menuSemuaProduk.addEventListener("click", function(event) {
        event.preventDefault();

        document.getElementById("halamanPelangganUtama").style.display = "none";
        document.getElementById("halamanKeranjang").style.display = "none";
        document.getElementById("halamanPesananSaya").style.display = "none";
        document.getElementById("halamanProfilSaya").style.display = "none";

        document.getElementById("halamanSemuaProduk").style.display = "block";

        tampilkanProdukPelanggan("daftarSemuaProduk");
    });
}

// KEMBALI DARI SEMUA PRODUK
const btnKembaliDariSemuaProduk =
    document.getElementById("btnKembaliDariSemuaProduk");

if (btnKembaliDariSemuaProduk) {
    btnKembaliDariSemuaProduk.addEventListener("click", function() {
        document.getElementById("halamanSemuaProduk").style.display = "none";
        document.getElementById("halamanPelangganUtama").style.display = "block";

        tampilkanProdukPelanggan();
    });
}

// PENCARIAN SEMUA PRODUK
async function cariSemuaProduk() {

    const kataKunci = document
        .getElementById("inputCariSemuaProduk")
        .value.trim();

    const daftarProduk = document.getElementById("daftarSemuaProduk");

    daftarProduk.innerHTML = "<p>Mencari produk...</p>";

    let query = supabaseClient
        .from("produk")
        .select(`
            id_produk,
            nama_produk,
            harga,
            diskon_persen,
            stok,
            foto_produk,
            kategori (nama_kategori)
        `)
        .gt("stok", 0)
        .order("id_produk", { ascending: true });

    if (kataKunci !== "") {
        query = query.ilike("nama_produk", `%${kataKunci}%`);
    }

    const { data, error } = await query;

    if (error) {
        console.error(error.message);
        daftarProduk.innerHTML = "<p>Gagal mencari produk.</p>";
        return;
    }

        if (!data || data.length === 0) {
            daftarProduk.innerHTML = "<p>Produk tidak ditemukan.</p>";
            return;
        }

        daftarProduk.innerHTML = "";

        data.forEach(function(produk) {

            const hargaAsli = Number(produk.harga) || 0;
            const diskon = Number(produk.diskon_persen) || 0;
            const hargaDiskon = Math.round(
                hargaAsli * (100 - diskon) / 100
            );

            const kartu = document.createElement("div");
            kartu.className = "produk-card";

            kartu.innerHTML = `
            <div class="produk-gambar">
                ${
                    produk.foto_produk
                    ? `<img src="${produk.foto_produk}" alt="${produk.nama_produk}">`
                    : `<div class="gambar-kosong">Tidak ada foto</div>`
                }

                ${
                    diskon > 0
                    ? `<span class="label-diskon">${diskon}% OFF</span>`
                    : ""
                }
            </div>

                <h3>${produk.nama_produk}</h3>
                <p>${produk.kategori?.nama_kategori || "-"}</p>
                    ${
            diskon > 0
            ? `
            <p style="text-decoration: line-through; color: #888;">
                ${hargaAsli.toLocaleString("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    maximumFractionDigits: 0
                })}
            </p>

            <span style="background-color: #E8A09A; color: white; padding: 4px 8px; border-radius: 6px;">
                Diskon ${diskon}%
            </span>

            <h4 style="color: #3F4A3C;">
                ${hargaDiskon.toLocaleString("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    maximumFractionDigits: 0
                })}
            </h4>
        `
        : `
            <p>Harga: ${hargaAsli.toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            })}</p>
        `
    }
            <p>Stok: ${produk.stok}</p>
            <button onclick="tambahKeKeranjang(${produk.id_produk})">
                Masukkan Keranjang
            </button>

            <button class="btn-beli-sekarang"
                onclick="beliSekarang(${produk.id_produk})">
                Beli Sekarang
            </button>
        `;

        daftarProduk.appendChild(kartu);
    });
}

// MENGHUBUNGKAN TOMBOL PENCARIAN
const btnCariSemuaProduk = document.getElementById("btnCariSemuaProduk");

if (btnCariSemuaProduk) {
    btnCariSemuaProduk.addEventListener("click", function() {
        cariSemuaProduk();
    });
}

// PENCARIAN DENGAN TOMBOL ENTER
const inputCariSemuaProduk = document.getElementById("inputCariSemuaProduk");

if (inputCariSemuaProduk) {
    inputCariSemuaProduk.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            cariSemuaProduk();
        }
    });
}

 // TOMBOL LIHAT PRODUK DI BERANDA
const btnLihatProduk = document.getElementById("btnLihatProduk");

if (btnLihatProduk) {
    btnLihatProduk.addEventListener("click", function(event) {
        event.preventDefault();

        document.getElementById("halamanPelangganUtama").style.display = "none";
        document.getElementById("halamanKeranjang").style.display = "none";
        document.getElementById("halamanPesananSaya").style.display = "none";
        document.getElementById("halamanProfilSaya").style.display = "none";

        document.getElementById("halamanSemuaProduk").style.display = "block";

        document.getElementById("inputCariSemuaProduk").value = "";

        tampilkanProdukPelanggan("daftarSemuaProduk");
    });
}
async function lihatDetailTransaksi(idTransaksi) {
    const { data, error } = await supabaseClient
        .from("detail_transaksi")
        .select(`
            jumlah,
            harga_satuan,
            subtotal,
            produk (
                nama_produk
            )
        `)
        .eq("id_transaksi", idTransaksi);

    if (error) {
        console.error("Gagal mengambil detail transaksi:", error.message);
        alert("Gagal memuat detail transaksi!");
        return;
    }

    if (!data || data.length === 0) {
        alert("Detail barang tidak ditemukan.");
        return;
    }

    let isiDetail = "DETAIL TRANSAKSI\n\n";

    data.forEach(function(item, index) {
        const namaProduk = item.produk
            ? item.produk.nama_produk
            : "Produk tidak ditemukan";

        const harga = Number(item.harga_satuan)
            .toLocaleString("id-ID");

        const subtotal = Number(item.subtotal)
            .toLocaleString("id-ID");

        isiDetail +=
            (index + 1) + ". " + namaProduk + "\n" +
            "   Harga: Rp" + harga + "\n" +
            "   Jumlah: " + item.jumlah + "\n" +
            "   Subtotal: Rp" + subtotal + "\n\n";
    });

    alert(isiDetail);
}

// MENAMPILKAN INFORMASI REKENING BERDASARKAN METODE PEMBAYARAN
const pilihanPembayaran = document.querySelectorAll(
    'input[name="metodePembayaran"]'
);

const informasiRekening = document.getElementById("informasiRekening");

function tampilkanInformasiRekening() {
    const metode = document.querySelector(
        'input[name="metodePembayaran"]:checked'
    );

    if (metode && informasiRekening) {
        informasiRekening.style.display =
            metode.value === "Transfer Bank" ? "block" : "none";
    }
}

pilihanPembayaran.forEach(function(pilihan) {
    pilihan.addEventListener("change", tampilkanInformasiRekening);
});

tampilkanInformasiRekening();


async function unggahBuktiPembayaran(file, idTransaksi) {

    if (!file) {
        alert("Pilih foto bukti transfer terlebih dahulu.");
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("File harus berupa gambar.");
        return;
    }

    const namaFile = `${idTransaksi}_${Date.now()}_${file.name}`;
    const lokasiFile = `bukti-transfer/${namaFile}`;

    // Upload gambar ke Storage
    const { data: uploadData, error: errorUpload } =
        await supabaseClient
            .storage
            .from("bukti-pembayaran")
            .upload(lokasiFile, file);

    if (errorUpload) {
        console.error("Upload gagal:", errorUpload);
        alert("Gagal mengunggah: " + errorUpload.message);
        return;
    }

    console.log("Upload berhasil:", uploadData);

    // Ambil URL gambar
    const { data: urlData } = supabaseClient
        .storage
        .from("bukti-pembayaran")
        .getPublicUrl(lokasiFile);

    const publicUrl = urlData.publicUrl;

    console.log("URL bukti pembayaran:", publicUrl);

    // Simpan URL ke tabel transaksi
    const { data: updateData, error: errorUpdate } =
        await supabaseClient
            .from("transaksi")
            .update({
                bukti_pembayaran: publicUrl
            })
            .eq("id_transaksi", idTransaksi)
            .select();

    if (errorUpdate) {
        console.error("Update transaksi gagal:", errorUpdate);
        alert("Gagal menyimpan URL: " + errorUpdate.message);
        return;
    }

    console.log("Data transaksi diperbarui:", updateData);

    if (!updateData || updateData.length === 0) {
        alert("URL tidak tersimpan. Periksa izin UPDATE pada tabel transaksi.");
        return;
    }

    alert("Bukti pembayaran berhasil diunggah!");

    tampilkanPesananSaya();
}


document.getElementById("daftarPesananSaya").addEventListener("change", function(event) {

    if (event.target.classList.contains("inputBuktiPembayaran")) {

        const file = event.target.files[0];
        const idTransaksi = event.target.dataset.id;

        if (file) {
            unggahBuktiPembayaran(file, idTransaksi);
        }

    }

});

async function verifikasiPembayaran(idTransaksi, statusBaru) {

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin mengubah status pembayaran?"
    );

    if (!konfirmasi) return;

    const { error } = await supabaseClient
        .from("transaksi")
        .update({
            status_transaksi: statusBaru
        })
        .eq("id_transaksi", idTransaksi);

    if (error) {
        console.error("Gagal mengubah status:", error.message);
        alert("Gagal mengubah status pembayaran: " + error.message);
        return;
    }

    alert("Status pembayaran berhasil diperbarui!");

    tampilkanDataTransaksi();
}

async function batalkanPesanan(idTransaksi) {

    const konfirmasi = confirm(
        "Apakah Anda yakin ingin membatalkan pesanan ini? Stok produk akan dikembalikan."
    );

    if (!konfirmasi) return;

    const { error } = await supabaseClient.rpc(
        "batalkan_pesanan",
        {
            p_id_transaksi: idTransaksi
        }
    );

    if (error) {
        console.error("Gagal membatalkan pesanan:", error.message);
        alert("Gagal membatalkan pesanan: " + error.message);
        return;
    }

    alert("Pesanan berhasil dibatalkan dan stok produk telah dikembalikan!");

    await tampilkanPesananSaya();
}


async function lihatDetailPesanan(idTransaksi) {

    const modal = document.getElementById("modalDetailPesanan");
    const isiDetail = document.getElementById("isiDetailPesanan");
    const totalDetail = document.getElementById("totalDetailPesanan");

    modal.style.display = "flex";

    isiDetail.innerHTML = `
        <tr>
            <td colspan="5">Memuat detail pesanan...</td>
        </tr>
    `;

    totalDetail.textContent = "Total: Rp0";

    const { data, error } = await supabaseClient
        .from("detail_transaksi")
        .select(`
            jumlah,
            harga_satuan,
            subtotal,
            produk (
                nama_produk
            )
        `)
        .eq("id_transaksi", idTransaksi);

    if (error) {
        console.error("Gagal mengambil detail pesanan:", error.message);

        isiDetail.innerHTML = `
            <tr>
                <td colspan="5">Gagal memuat detail pesanan.</td>
            </tr>
        `;
        return;
    }

    if (!data || data.length === 0) {
        isiDetail.innerHTML = `
            <tr>
                <td colspan="5">Detail produk tidak ditemukan.</td>
            </tr>
        `;
        return;
    }

    let total = 0;

    isiDetail.innerHTML = "";

    data.forEach(function(item, index) {

        total += Number(item.subtotal);

        const baris = document.createElement("tr");

        baris.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.produk?.nama_produk || "Produk"}</td>
            <td>${Number(item.harga_satuan).toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            })}</td>
            <td>${item.jumlah}</td>
            <td>${Number(item.subtotal).toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            })}</td>
        `;

        isiDetail.appendChild(baris);
    });

    totalDetail.textContent =
        "Total: " + total.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        });
}

// TUTUP POPUP DETAIL PESANAN
document.getElementById("btnTutupDetailPesanan")
    ?.addEventListener("click", function() {

        document.getElementById("modalDetailPesanan").style.display = "none";

    });

const modalDetail = document.getElementById("modalDetailPesanan");

modalDetail?.addEventListener("click", function(event) {

    if (event.target === modalDetail) {
        modalDetail.style.display = "none";
    }

});

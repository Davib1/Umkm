// main.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js';

// --- Konfigurasi Firebase (sesuai file yang Anda lampirkan) ---
const firebaseConfig = {
  apiKey: "AIzaSyBqA3VY7nesgz3RdMfA0UVQEGIndCIKYU4",
  authDomain: "insan-cemerlang-5d3f1.firebaseapp.com",
  projectId: "insan-cemerlang-5d3f1",
  storageBucket: "insan-cemerlang-5d3f1.firebasestorage.app",
  messagingSenderId: "984409520135",
  appId: "1:984409520135:web:ab40d89c13ac01c5f4d2a2",
  measurementId: "G-08T152X3L6"
};

// Inisialisasi firebase
const aplikasi = initializeApp(firebaseConfig);
const basisdata = getFirestore(aplikasi);

// ----------------- BAGIAN BARANG -----------------

// ambil daftar barang (urut berdasarkan nama)
export async function ambilDaftarBarang() {
  const refDokumen = collection(basisdata, "barang");
  const kueri = query(refDokumen, orderBy("nama"));
  const cuplikankueri = await getDocs(kueri);

  let hasil = [];
  cuplikankueri.forEach((dok) => {
    hasil.push({
      id: dok.id,
      nama: dok.data().nama,
      harga: dok.data().harga,
      stok: dok.data().stok,
      createdAt: dok.data().createdAt ? dok.data().createdAt.toMillis ? dok.data().createdAt.toMillis() : null : null
    });
  });
  return hasil;
}

// tambah barang
export async function tambahBarang(obj) {
  try {
    // validasi sederhana
    if (!obj.nama || obj.harga == null || obj.stok == null) throw new Error('Field barang tidak lengkap');
    await addDoc(collection(basisdata, "barang"), {
      nama: obj.nama,
      harga: Number(obj.harga),
      stok: Number(obj.stok),
      createdAt: serverTimestamp()
    });
    console.log('Berhasil tambah barang');
  } catch (err) {
    console.error('Gagal tambah barang', err);
    throw err;
  }
}

// ubah barang
export async function ubahBarang(id, obj) {
  try {
    const ref = doc(basisdata, 'barang', id);
    await updateDoc(ref, {
      nama: obj.nama,
      harga: Number(obj.harga),
      stok: Number(obj.stok),
      updatedAt: serverTimestamp()
    });
    console.log('Berhasil ubah barang');
  } catch (err) {
    console.error('Gagal ubah barang', err);
    throw err;
  }
}

// hapus barang
export async function hapusBarang(id) {
  try {
    await deleteDoc(doc(basisdata, 'barang', id));
    console.log('Berhasil hapus barang');
  } catch (err) {
    console.error('Gagal hapus barang', err);
    throw err;
  }
}

// ----------------- BAGIAN PENJUALAN -----------------

// ambil daftar penjualan (dengan nama barang bila ada)
export async function ambilDaftarPenjualan() {
  const refDokumen = collection(basisdata, "penjualan");
  const kueri = query(refDokumen, orderBy("tanggal", "desc"));
  const cuplikankueri = await getDocs(kueri);

  // ambil semua barang untuk lookup nama
  const semuaBarang = await ambilDaftarBarang();

  let hasil = [];
  cuplikankueri.forEach((dok) => {
    const data = dok.data();
    const barang = semuaBarang.find(b => b.id === data.barangId);
    hasil.push({
      id: dok.id,
      barangId: data.barangId,
      namaBarang: barang ? barang.nama : null,
      jumlah: data.jumlah,
      total: data.total,
      tanggal: data.tanggal ? (data.tanggal.toMillis ? data.tanggal.toMillis() : null) : null
    });
  });
  return hasil;
}

// tambah penjualan
export async function tambahPenjualan(obj) {
  try {
    if (!obj.barangId || obj.jumlah == null || obj.total == null) throw new Error('Field penjualan tidak lengkap');

    await addDoc(collection(basisdata, "penjualan"), {
      barangId: obj.barangId,
      jumlah: Number(obj.jumlah),
      total: Number(obj.total),
      tanggal: serverTimestamp()
    });

    // Catatan: pengurangan stok idealnya dilakukan dengan transaction.
    // Untuk demo/sederhana, tidak melakukan update stok otomatis.
    console.log('Berhasil tambah penjualan');
  } catch (err) {
    console.error('Gagal tambah penjualan', err);
    throw err;
  }
}

// ubah penjualan
export async function ubahPenjualan(id, obj) {
  try {
    const ref = doc(basisdata, 'penjualan', id);
    await updateDoc(ref, {
      barangId: obj.barangId,
      jumlah: Number(obj.jumlah),
      total: Number(obj.total),
      updatedAt: serverTimestamp()
    });
    console.log('Berhasil ubah penjualan');
  } catch (err) {
    console.error('Gagal ubah penjualan', err);
    throw err;
  }
}

// hapus penjualan
export async function hapusPenjualan(id) {
  try {
    await deleteDoc(doc(basisdata, 'penjualan', id));
    console.log('Berhasil hapus penjualan');
  } catch (err) {
    console.error('Gagal hapus penjualan', err);
    throw err;
  }
}

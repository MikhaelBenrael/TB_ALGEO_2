import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';
import Pagination from '../components/Pagination';
import { ENDPOINTS } from '../api/config'; // Import alamat backend.

// Menerima props 'searchQuery' (teks filter) dan 'onBookClick' (fungsi navigasi) dari App.jsx
const HomeView = ({ searchQuery, onBookClick }) => {
  // [STATE] Menyimpan ARRAY seluruh buku yang didapat dari database.
  const [books, setBooks] = useState([]);
  // [STATE] Halaman berapa yang sedang aktif (Pagination).
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; // Konfigurasi: 8 buku per halaman.
  // [STATE] Status loading dan error.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // [EFFECT] useEffect dengan [] artinya: Jalankan kode di dalamnya SEKALI SAJA saat komponen pertama muncul.
  useEffect(() => {
    // Fungsi async untuk mengambil data.
    const fetchBooks = async () => {
      try {
        // [FETCH] Request data ke backend (http://127.0.0.1:5000/api/books).
        // Ini memicu fungsi 'get_all_books' di app.py.
        const response = await fetch(ENDPOINTS.BOOKS);
        
        // Cek apakah server merespon dengan sukses (status 200).
        if (!response.ok) throw new Error("Gagal mengambil data");
        
        // Ubah respons mentah server menjadi format JSON (Objek JavaScript).
        const result = await response.json();
        
        // Validasi data: Pastikan formatnya sesuai harapan (punya properti 'data' berupa array).
        if (result.status === "success" && Array.isArray(result.data)) {
            setBooks(result.data); // SIMPAN DATA KE STATE 'books'.
        } else if (Array.isArray(result)) {
            setBooks(result); // Fallback jika backend langsung kirim array.
        } else {
            setBooks([]); // Jika format salah, set kosong.
        }

      } catch (err) {
        console.error(err);
        setError("Gagal memuat buku.");
      } finally {
        setLoading(false); // Matikan loading spinner (selesai atau gagal).
      }
    };

    fetchBooks(); // Jalankan fungsi di atas.
  }, []);

  // [LOGIKA FILTERING]
  // Ambil array 'books', saring (filter) yang judulnya mengandung teks 'searchQuery'.
  // .toLowerCase() digunakan agar pencarian tidak peduli huruf besar/kecil.
  const filteredBooks = books.filter(book => 
    book.title && book.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // [LOGIKA PAGINASI]
  // Hitung total halaman: (Jumlah buku tersaring / 8) dibulatkan ke atas (Math.ceil).
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  
  // Potong array buku (slice) agar hanya menampilkan buku untuk halaman saat ini.
  // Rumus: (Halaman - 1) * 8 sampai Halaman * 8.
  // Halaman 1: index 0 s/d 8. Halaman 2: index 8 s/d 16.
  const displayedBooks = filteredBooks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // [RENDER KONDISIONAL] Jika masih loading, tampilkan teks loading.
  if (loading) return <div style={{textAlign: 'center', marginTop: 50}}>Memuat data buku...</div>;
  if (error) return <div style={{textAlign: 'center', marginTop: 50, color: 'red'}}>{error}</div>;

  return (
    <div className="fade-in">
      {/* Bagian Judul Halaman */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-title)', marginBottom: '8px' }}>
          Koleksi Buku
        </h1>
        <p style={{ color: 'var(--text-subtitle)', fontSize: '15px', margin: 0 }}>
          Temukan buku favoritmu dengan cepat
        </p>
      </div>

      {/* Bagian Grid (Susunan Kotak Buku) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)', // Buat 4 kolom sama besar.
        gap: '24px', // Jarak antar kartu.
        alignItems: 'stretch' 
      }}>
        {/* LOOPING: Untuk setiap buku di 'displayedBooks', buat satu komponen <BookCard> */}
        {displayedBooks.map((book) => (
          <BookCard 
            key={book.id} // React butuh ID unik untuk setiap item list.
            book={book}   // Kirim objek buku lengkap ke komponen anak.
            onClick={() => onBookClick(book)} // Saat kartu diklik, lapor ke fungsi onBookClick (di App.jsx).
          />
        ))}
      </div>

      {/* Bagian Navigasi Halaman (Bawah) */}
      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={setCurrentPage} // Kirim fungsi pengubah state halaman.
      />
    </div>
  );
};

export default HomeView;
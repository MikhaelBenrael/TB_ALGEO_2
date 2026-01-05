import React, { useState } from 'react';
// [BARIS 3-7] Import semua komponen anak yang akan dipanggil/ditampilkan.
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import HomeView from './views/HomeView';
import ImageSearchView from './views/ImageSearchView';
import BookDetailView from './views/BookDetailView';

function App() {
  // [STATE 1] 'activeTab': Menyimpan string menu apa yang aktif ('home' atau 'search-image').
  // Awalnya (default) diset ke 'home'.
  const [activeTab, setActiveTab] = useState('home'); 

  // [STATE 2] 'selectedBook': Menyimpan OBJEK BUKU lengkap jika user sedang melihat detail.
  // Jika null, berarti user sedang di halaman daftar (list).
  const [selectedBook, setSelectedBook] = useState(null);

  // [STATE 3] 'searchQuery': Menyimpan teks yang diketik user di kotak pencarian.
  // Disimpan di sini agar bisa dikirim ke HomeView untuk memfilter buku.
  const [searchQuery, setSearchQuery] = useState('');

  // [FUNGSI 1] Dipanggil ketika user mengklik sebuah kartu buku (BookCard).
  // Parameter 'book' adalah data buku (JSON) dari backend.
  const handleBookClick = (book) => {
    setSelectedBook(book); // Ubah state selectedBook -> React otomatis merender ulang tampilan ke DetailView.
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll layar ke paling atas.
  };

  // [FUNGSI 2] Dipanggil ketika user klik tombol "Kembali" di halaman detail.
  const handleBack = () => {
    setSelectedBook(null); // Set ke null -> React otomatis merender ulang tampilan kembali ke List/Grid.
  };

  // [FUNGSI 3] Dipanggil ketika user klik menu di Sidebar (kiri).
  // Parameter 'tabId' bisa berupa 'home' atau 'search-image'.
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);     // Ubah tab aktif.
    setSelectedBook(null);   // Tutup detail buku jika sedang terbuka.
    setSearchQuery('');      // Bersihkan kotak pencarian.
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // [LOGIKA UI] Menentukan kapan kotak pencarian (input) boleh muncul di Topbar.
  // Syarat: Harus di tab 'home' DAN sedang TIDAK membuka detail buku.
  const shouldShowSearch = activeTab === 'home' && !selectedBook;

  // [RENDER] Bagian HTML (JSX) yang dikembalikan.
  return (
    <div className="layout-container">
      {/* TAMPILKAN SIDEBAR 
         Props yang dikirim:
         - activeTab: Agar Sidebar tahu menu mana yang harus di-highlight.
         - setActiveTab: Agar Sidebar bisa minta App mengganti tab saat menu diklik.
      */}
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />

      <main className="main-content">
        {/* TAMPILKAN TOPBAR 
           Props yang dikirim:
           - onSearch: Fungsi untuk mengubah state searchQuery di App saat user mengetik.
           - showSearch: Boolean (true/false) untuk menampilkan/sembunyikan input.
        */}
        <Topbar onSearch={setSearchQuery} showSearch={shouldShowSearch} />

        {/* LOGIKA PERCABANGAN TAMPILAN (ROUTING MANUAL) */}
        {selectedBook ? (
          // KONDISI 1: Jika ada buku yang dipilih -> Tampilkan Detail.
          <BookDetailView 
            book={selectedBook}          // Kirim data buku ke DetailView.
            onBack={handleBack}          // Kirim fungsi tombol kembali.
            onBookClick={handleBookClick}// Kirim fungsi klik (untuk rekomendasi di dalam detail).
          />
        ) : activeTab === 'search-image' ? (
          // KONDISI 2: Jika tab Search Image aktif -> Tampilkan Halaman Upload.
          <ImageSearchView onBookClick={handleBookClick} />
        ) : (
          // KONDISI 3 (Default): Tampilkan Halaman Home.
          <HomeView 
            searchQuery={searchQuery}    // Kirim teks pencarian untuk filtering.
            onBookClick={handleBookClick}// Kirim fungsi agar kartu buku bisa diklik.
          />
        )}
      </main>
    </div>
  );
}

export default App;
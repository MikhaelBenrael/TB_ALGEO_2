// Mengexport konstanta string. 'export' artinya variabel ini bisa diambil file lain.
// Ini adalah alamat IP lokal tempat server Python (app.py) berjalan.
export const API_BASE_URL = "http://127.0.0.1:5000";

// Mengexport objek berisi daftar URL spesifik (endpoints).
// File lain tinggal panggil ENDPOINTS.BOOKS daripada ketik URL manual.
export const ENDPOINTS = {
  // Menggabungkan base URL dengan '/api/books'.
  // Digunakan di HomeView.jsx untuk mengambil semua buku.
  // Terhubung ke fungsi: @app.route('/api/books') di app.py
  BOOKS: `${API_BASE_URL}/api/books`,

  // Digunakan di ImageSearchView.jsx untuk upload gambar.
  // Terhubung ke fungsi: @app.route('/api/search-image') di app.py
  SEARCH_IMAGE: `${API_BASE_URL}/api/search-image`,

  // Ini adalah Arrow Function. Menerima parameter 'id'.
  // Digunakan di BookDetailView.jsx: ENDPOINTS.RECOMMEND(123) -> ".../api/recommend/123"
  // Terhubung ke fungsi: @app.route('/api/recommend/<book_id>') di app.py
  RECOMMEND: (id) => `${API_BASE_URL}/api/recommend/${id}`,
};

// Fungsi utilitas untuk memperbaiki URL gambar.
// Dipanggil di BookCard.jsx dan BookDetailView.jsx untuk menampilkan sampul.
export const getStaticUrl = (path) => {
  if (!path) return null; // Jika path kosong (null/undefined), kembalikan null.
  if (path.startsWith('http')) return path; // Jika path sudah link lengkap (https://...), biarkan.
  
  // Jika path dimulai dengan '/', buang '/' itu (slice(1)) agar tidak double slash saat digabung.
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  // Gabungkan Base URL + folder data backend + nama file bersih.
  // Contoh: "http://127.0.0.1:5000/data/covers/book1.jpg"
  return `${API_BASE_URL}/data/${cleanPath}`;
};
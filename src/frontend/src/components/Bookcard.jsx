import React from 'react';
import { getStaticUrl } from '../api/config'; // Import helper untuk URL gambar.

// Menerima props:
// - book: Objek data buku {id, title, cover, txt, ...}
// - onClick: Fungsi yang dijalankan saat kartu diklik.
const BookCard = ({ book, onClick }) => {
  
  // [LOGIKA URL GAMBAR]
  // Jika 'book.cover' ada isinya (misal "covers/abc.jpg"), 
  // ubah jadi URL lengkap lewat getStaticUrl -> "http://.../data/covers/abc.jpg".
  const imageUrl = book.cover ? getStaticUrl(book.cover) : null;

  return (
    <div 
      onClick={onClick} // Pasang Event Listener klik pada div pembungkus.
      className="book-card"
      style={{
        backgroundColor: 'var(--bg-card)', 
        borderRadius: '12px',
        padding: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)', 
        cursor: 'pointer', // Ubah kursor mouse jadi telunjuk tangan.
        transition: 'transform 0.2s', // Animasi halus saat hover.
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        height: '100%',
        boxSizing: 'border-box'
      }}
      // Efek visual interaktif saat mouse masuk/keluar area (kartu naik sedikit).
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
      {/* Bagian Gambar */}
      <div style={{
        width: '100%', aspectRatio: '2/3', // Rasio standar buku.
        borderRadius: '8px', marginBottom: '12px', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
      }}>
        {/* Render Kondisional: Jika ada URL gambar, tampilkan <img>. Jika tidak, ikon buku. */}
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={book.title}
            // [ERROR HANDLING] Jika gambar gagal dimuat (404 Not Found),
            // sembunyikan <img> dan ganti dengan emoji buku 📖.
            onError={(e) => { 
                e.target.style.display = 'none'; 
                e.target.parentElement.innerHTML = '<span style="font-size: 24px;">📖</span>';
            }} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
          />
        ) : (
          <span style={{ fontSize: '24px', color: '#9CA3AF' }}>📖</span>
        )}
      </div>

      {/* Bagian Judul */}
      <div style={{ textAlign: 'center', width: '100%' }}>
        <h3 style={{ 
          fontSize: '13px', fontWeight: '600', color: 'var(--text-title)', margin: 0,
          // CSS trick agar teks yang terlalu panjang dipotong (...) setelah 2 baris.
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: '1.4'
        }}>
          {book.title}
        </h3>
      </div>
    </div>
  );
};

export default BookCard;
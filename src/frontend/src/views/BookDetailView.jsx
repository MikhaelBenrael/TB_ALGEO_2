import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';
import { ENDPOINTS, getStaticUrl } from '../api/config'; 

// Props 'book': Data buku yang sedang dilihat.
const BookDetailView = ({ book, onBack, onBookClick }) => {
  // [STATE]
  const [recommendations, setRecommendations] = useState([]); // Daftar buku rekomendasi.
  const [bookContent, setBookContent] = useState("Memuat isi buku..."); // Teks isi novel.
  const [loadingRecs, setLoadingRecs] = useState(false); // Loading rekomendasi.
  
  // Siapkan URL gambar sampul untuk ditampilkan.
  const coverUrl = getStaticUrl(book.cover);

  // [EFFECT] Dijalankan setiap kali user memilih buku baru (dependency array: [book]).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll ke atas.

    // === BAGIAN 1: AMBIL ISI TEKS BUKU (.txt) ===
    if (book.txt) {
        setBookContent("Sedang mengunduh teks...");
  
        // Konversi path "txt/buku1.txt" menjadi "http://.../data/txt/buku1.txt"
        const txtUrl = getStaticUrl(book.txt);
        
        console.log("Fetching TXT from:", txtUrl); 

        // Fetch file teks langsung.
        fetch(txtUrl)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
                return res.text(); // PENTING: Gunakan .text() karena isinya string biasa, bukan JSON.
            })
            .then(text => setBookContent(text)) // Masukkan teks novel ke state.
            .catch(err => {
                console.error(err);
                setBookContent(`Gagal memuat isi buku. Pastikan file ada di backend.\n(${txtUrl})`);
            });
    } else {
        setBookContent("File konten tidak tersedia.");
    }

    // === BAGIAN 2: AMBIL REKOMENDASI (LSA) ===
    setLoadingRecs(true);
    // Panggil API: http://.../api/recommend/123
    // Memicu 'get_recommendations' di app.py.
    fetch(ENDPOINTS.RECOMMEND(book.id))
      .then(res => {
        if (!res.ok) throw new Error("Gagal mengambil rekomendasi");
        return res.json();
      })
      .then(data => {
         // Simpan array buku rekomendasi ke state.
         setRecommendations(data.status === 'success' ? data.data : data); 
         setLoadingRecs(false);
      })
      .catch(err => {
         console.error("Error fetching recommendations:", err);
         setRecommendations([]);
         setLoadingRecs(false);
      });

  }, [book]); // Jika 'book' berubah (user klik salah satu rekomendasi), jalankan ulang semua ini.

  return (
    <div className="fade-in">
      <button 
        onClick={onBack}
        style={{ /* Styles tombol kembali */ }}
      >
        ← Kembali ke Koleksi
      </button>

      {/* LAYOUT DETAIL ATAS: Gambar Kiri, Judul & Teks Kanan */}
      <div style={{ 
        display: 'flex', gap: '40px', backgroundColor: 'white', padding: '32px', 
        borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', 
        marginBottom: '40px', alignItems: 'flex-start' 
      }}>
        <div style={{ width: '220px', flexShrink: 0 }}>
            <img 
              src={coverUrl} 
              alt={book.title} 
              style={{ width: '100%', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', objectFit: 'cover', aspectRatio: '2/3' }} 
            />
        </div>

        <div style={{ flex: 1, width: '100%', minWidth: 0 }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '20px', color: 'var(--text-title)', lineHeight: '1.2' }}>
            {book.title}
          </h1>
          
          <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#374151' }}>
              Isi Buku
            </h3>
            {/* KOTAK SCROLL TEKS BUKU */}
            <div style={{ 
              backgroundColor: '#F9FAFB', padding: '24px', borderRadius: '12px', 
              color: '#374151', lineHeight: '1.8', fontSize: '15px',
              border: '1px solid #F3F4F6', fontFamily: 'Georgia, serif',
              height: '400px', overflowY: 'auto', whiteSpace: 'pre-wrap' // pre-wrap menjaga enter/paragraf asli.
            }}>
              {bookContent}
            </div>
          </div>
        </div>
      </div>

      {/* LAYOUT BAWAH: Daftar Rekomendasi */}
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', color: 'var(--text-title)' }}>
          Rekomendasi Terkait (LSA)
        </h3>
        
        {loadingRecs ? (
          <div style={{ color: 'var(--text-subtitle)', fontStyle: 'italic' }}>Sedang mencari buku yang mirip...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', alignItems: 'stretch' }}>
            {recommendations.length > 0 ? (
                // Looping menampilkan rekomendasi
                recommendations.map(recBook => (
                  <div key={recBook.id} style={{ display: 'flex', flexDirection: 'column' }}>
                      <BookCard 
                        book={recBook} 
                        onClick={() => onBookClick(recBook)} // Recursive! Klik ini akan merender ulang halaman ini dengan buku baru.
                      />
                      <div style={{ fontSize: '11px', color: '#9CA3AF', textAlign: 'center', marginTop: '6px' }}>
                        {/* Menampilkan skor kemiripan dari backend (LSA) */}
                        Kecocokan: {(recBook.similarity * 100).toFixed(1)}%
                      </div>
                  </div>
                ))
            ) : (
                <div style={{ color: 'var(--text-subtitle)', gridColumn: '1 / -1' }}>Tidak ada rekomendasi yang cukup mirip ditemukan.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookDetailView;
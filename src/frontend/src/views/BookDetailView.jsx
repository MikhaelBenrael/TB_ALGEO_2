import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';
import { ENDPOINTS, getStaticUrl } from '../api/config'; 

const BookDetailView = ({ book, onBack, onBookClick }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [bookContent, setBookContent] = useState("Memuat isi buku...");
  const [loadingRecs, setLoadingRecs] = useState(false);
  
  const coverUrl = getStaticUrl(book.cover);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (book.txt) {
        setBookContent("Sedang mengunduh teks...");
  
        const txtUrl = getStaticUrl(book.txt);
        
        console.log("Fetching TXT from:", txtUrl); 

        fetch(txtUrl)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
                return res.text();
            })
            .then(text => setBookContent(text))
            .catch(err => {
                console.error(err);
                setBookContent(`Gagal memuat isi buku. Pastikan file ada di backend.\n(${txtUrl})`);
            });
    } else {
        setBookContent("File konten tidak tersedia.");
    }

    setLoadingRecs(true);
    fetch(ENDPOINTS.RECOMMEND(book.id))
      .then(res => {
        if (!res.ok) throw new Error("Gagal mengambil rekomendasi");
        return res.json();
      })
      .then(data => {
         setRecommendations(data.status === 'success' ? data.data : data); 
         setLoadingRecs(false);
      })
      .catch(err => {
         console.error("Error fetching recommendations:", err);
         setRecommendations([]);
         setLoadingRecs(false);
      });

  }, [book]);

  return (
    <div className="fade-in">
      <button 
        onClick={onBack}
        style={{ 
          background: 'none', border: 'none', cursor: 'pointer', marginBottom: '20px',
          color: 'var(--text-subtitle)', display: 'flex', alignItems: 'center', gap: '8px',
          fontSize: '14px', fontWeight: '500'
        }}
      >
        ← Kembali ke Koleksi
      </button>

      {/* DETAIL ATAS */}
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
            <div style={{ 
              backgroundColor: '#F9FAFB', padding: '24px', borderRadius: '12px', 
              color: '#374151', lineHeight: '1.8', fontSize: '15px',
              border: '1px solid #F3F4F6', fontFamily: 'Georgia, serif',
              height: '400px', overflowY: 'auto', whiteSpace: 'pre-wrap'
            }}>
              {bookContent}
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', color: 'var(--text-title)' }}>
          Rekomendasi Terkait (LSA)
        </h3>
        
        {loadingRecs ? (
          <div style={{ color: 'var(--text-subtitle)', fontStyle: 'italic' }}>Sedang mencari buku yang mirip...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', alignItems: 'stretch' }}>
            {recommendations.length > 0 ? (
                recommendations.map(recBook => (
                  <div key={recBook.id} style={{ display: 'flex', flexDirection: 'column' }}>
                      <BookCard 
                        book={recBook} 
                        onClick={() => onBookClick(recBook)} 
                      />
                      <div style={{ fontSize: '11px', color: '#9CA3AF', textAlign: 'center', marginTop: '6px' }}>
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
import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';
import localData from '../data/mappers.json'; 

const BookDetailView = ({ book, onBack, onBookClick }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [bookContent, setBookContent] = useState("Memuat isi buku...");
  
  const coverUrl = book.cover ? `/${book.cover}` : null;

  useEffect(() => {
    // 1. Fetch Konten
    if (book.txt) {
        fetch(`/${book.txt}`)
            .then(res => {
                if (!res.ok) throw new Error("Gagal");
                return res.text();
            })
            .then(text => setBookContent(text))
            .catch(() => setBookContent("Gagal memuat isi buku."));
    } else {
        setBookContent("File konten tidak tersedia.");
    }

    // 2. Rekomendasi (5 Item)
    const allBooks = Object.keys(localData).map(k => ({ id: k, ...localData[k] }));
    const randomRecs = allBooks
      .filter(b => b.id !== book.id)
      .sort(() => 0.5 - Math.random()) 
      .slice(0, 5); 
    setRecommendations(randomRecs);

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

      {/* PANEL DETAIL */}
      <div style={{ 
        display: 'flex', gap: '40px', backgroundColor: 'white', padding: '32px', 
        borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', 
        marginBottom: '40px', alignItems: 'flex-start' 
      }}>
        <div style={{ width: '220px', flexShrink: 0 }}>
          {coverUrl ? (
            <img src={coverUrl} alt={book.title} style={{ width: '100%', borderRadius: '8px' }} />
          ) : (
            <div style={{ width: '100%', aspectRatio: '2/3', background: '#eee', borderRadius: '8px' }} />
          )}
        </div>

        <div style={{ flex: 1, width: '100%', minWidth: 0 }}>
          <h1 style={{ 
            fontSize: '28px', fontWeight: '700', marginBottom: '20px', 
            color: 'var(--text-title)', lineHeight: '1.2' 
          }}>
            {book.title}
          </h1>
          
          <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#374151' }}>
              Isi Buku
            </h3>
            <div style={{ 
              backgroundColor: '#F9FAFB', padding: '20px', borderRadius: '12px', 
              color: '#374151', lineHeight: '1.6', fontSize: '14px',
              border: '1px solid #F3F4F6', fontFamily: 'Georgia, serif',
              height: '400px', overflowY: 'auto', whiteSpace: 'pre-wrap'
            }}>
              {bookContent}
            </div>
          </div>
        </div>
      </div>

      {/* REKOMENDASI */}
      <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', color: 'var(--text-title)' }}>
        Rekomendasi Terkait (LSA)
      </h3>
      
      <div style={{ 
        display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', 
        gap: '20px', alignItems: 'stretch' 
      }}>
        {recommendations.map(recBook => (
          <BookCard 
            key={recBook.id} 
            book={recBook} 
            onClick={() => onBookClick(recBook)} 
          />
        ))}
      </div>
    </div>
  );
};

export default BookDetailView;
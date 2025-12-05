import React from 'react';
import { getStaticUrl } from '../api/config'; 

const BookCard = ({ book, onClick }) => {
  const imageUrl = book.cover ? getStaticUrl(book.cover) : null;

  return (
    <div 
      onClick={onClick}
      className="book-card"
      style={{
        backgroundColor: 'var(--bg-card)', 
        borderRadius: '12px',
        padding: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)', 
        cursor: 'pointer',
        transition: 'transform 0.2s',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        height: '100%',
        boxSizing: 'border-box'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
      {/* Gambar Sampul */}
      <div style={{
        width: '100%', aspectRatio: '2/3', backgroundColor: '#F3F4F6',
        borderRadius: '8px', marginBottom: '12px', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
      }}>
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={book.title}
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

      {/* Judul */}
      <div style={{ textAlign: 'center', width: '100%' }}>
        <h3 style={{ 
          fontSize: '13px', fontWeight: '600', color: 'var(--text-title)', margin: 0,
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
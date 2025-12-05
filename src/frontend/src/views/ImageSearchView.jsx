import React, { useState } from 'react';
import BookCard from '../components/BookCard';
import { ENDPOINTS } from '../api/config';

const ImageSearchView = ({ onBookClick }) => {
  const [preview, setPreview] = useState(null);
  const [results, setResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);


  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      setResults([]); 
      setIsProcessing(true);

      const formData = new FormData();
      formData.append('image', file);

      try {
        const response = await fetch(ENDPOINTS.SEARCH_IMAGE, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        
        if (data.status === 'success' && Array.isArray(data.data)) {
          setResults(data.data);
        } else {
          alert("Gagal: " + (data.message || "Respon tidak valid"));
        }

      } catch (error) {
          console.error("Error connecting to backend:", error);
          alert("Terjadi kesalahan koneksi. Pastikan backend Python berjalan.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="fade-in">
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', color: 'var(--text-title)' }}>
        Cari via Sampul
      </h2>

      {/* Area Upload */}
      <div style={{
        backgroundColor: 'white', 
        border: '2px dashed #D1D5DB', 
        borderRadius: '16px',
        padding: '40px', 
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        marginBottom: '40px', 
        position: 'relative',
        height: '250px',
        transition: 'all 0.2s',
        cursor: 'pointer'
      }}>
        <input 
          type="file" 
          accept="image/*"
          onChange={handleFileChange}
          style={{ 
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
            opacity: 0, cursor: 'pointer' 
          }}
        />
        
        {preview ? (
          <div style={{ textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <img 
              src={preview} 
              alt="Preview" 
              style={{ maxHeight: '160px', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} 
            />
            <p style={{ marginTop: '12px', color: '#2563EB', fontSize: '13px', fontWeight: '500' }}>
              Klik untuk ganti gambar
            </p>
          </div>
        ) : (
          <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px', color: '#9CA3AF' }}>📷</div>
            <p style={{ color: '#4B5563', fontWeight: '500' }}>
              Klik atau seret gambar sampul ke sini
            </p>
            <p style={{ color: '#9CA3AF', fontSize: '12px', marginTop: '4px' }}>
              Format JPG/PNG
            </p>
          </div>
        )}
      </div>

      {isProcessing && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6B7280' }}>
          <p>Sedang menganalisis kemiripan gambar...</p>
        </div>
      )}

      {/* Grid Hasil Pencarian */}
      {!isProcessing && results.length > 0 && (
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', color: 'var(--text-title)' }}>
            Hasil Pencarian (5 Paling Mirip)
          </h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(5, 1fr)', 
            gap: '20px',
            alignItems: 'stretch' 
          }}>
            {results.map((book) => (
              <BookCard 
                key={book.id} 
                book={book} 
                onClick={() => onBookClick(book)} 
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageSearchView;
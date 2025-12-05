import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';
import Pagination from '../components/Pagination';
import { ENDPOINTS } from '../api/config';

const HomeView = ({ searchQuery, onBookClick }) => {
  const [books, setBooks] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch(ENDPOINTS.BOOKS);
        if (!response.ok) throw new Error("Gagal mengambil data");
        
        const result = await response.json();
        
        if (result.status === "success" && Array.isArray(result.data)) {
            setBooks(result.data);
        } else if (Array.isArray(result)) {
            setBooks(result);
        } else {
            setBooks([]); 
        }

      } catch (err) {
        console.error(err);
        setError("Gagal memuat buku.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  const filteredBooks = books.filter(book => 
    book.title && book.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  const displayedBooks = filteredBooks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) return <div style={{textAlign: 'center', marginTop: 50}}>Memuat data buku...</div>;
  if (error) return <div style={{textAlign: 'center', marginTop: 50, color: 'red'}}>{error}</div>;

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-title)', marginBottom: '8px' }}>
          Koleksi Buku
        </h1>
        <p style={{ color: 'var(--text-subtitle)', fontSize: '15px', margin: 0 }}>
          Temukan buku favoritmu dengan cepat
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '24px',
        alignItems: 'stretch' 
      }}>
        {displayedBooks.map((book) => (
          <BookCard 
            key={book.id} 
            book={book} 
            onClick={() => onBookClick(book)} 
          />
        ))}
      </div>

      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={setCurrentPage} 
      />
    </div>
  );
};

export default HomeView;
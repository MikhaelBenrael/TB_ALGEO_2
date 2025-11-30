import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';
import Pagination from '../components/Pagination';
import rawData from '../data/mappers.json'; 

const HomeView = ({ searchQuery, onBookClick }) => {
  const [books, setBooks] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; 

  useEffect(() => {
    const booksArray = Object.keys(rawData).map(key => ({
      id: key,
      ...rawData[key]
    }));
    setBooks(booksArray);
  }, []);

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  const displayedBooks = filteredBooks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '5px', color: 'var(--text-title)' }}>Koleksi Buku</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Temukan buku favoritmu dengan cepat</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)', // 4 Kolom
        gap: '25px',
        minHeight: '400px'
      }}>
        {displayedBooks.map((book) => (
          <BookCard key={book.id} book={book} onClick={() => onBookClick(book)} />
        ))}
      </div>

      {/* Pagination Component */}
      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={setCurrentPage} 
      />
    </div>
  );
};

export default HomeView;
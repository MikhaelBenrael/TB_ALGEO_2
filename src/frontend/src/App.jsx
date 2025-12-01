import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import HomeView from './views/HomeView';
import ImageSearchView from './views/ImageSearchView';
import BookDetailView from './views/BookDetailView';

function App() {
  const [activeTab, setActiveTab] = useState('home'); 
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Navigasi: Klik Buku -> Buka Detail
  const handleBookClick = (book) => {
    setSelectedBook(book);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigasi: Kembali dari Detail -> List
  const handleBack = () => {
    setSelectedBook(null);
  };

  // Navigasi: Ganti Tab Menu
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSelectedBook(null);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const shouldShowSearch = activeTab === 'home' && !selectedBook;
  return (
    <div className="layout-container">
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />

      <main className="main-content">
        <Topbar onSearch={setSearchQuery} showSearch={shouldShowSearch} />

        {selectedBook ? (
          <BookDetailView 
            book={selectedBook} 
            onBack={handleBack} 
            onBookClick={handleBookClick} 
          />
        ) : activeTab === 'search-image' ? (
          <ImageSearchView onBookClick={handleBookClick} />
        ) : (
          <HomeView searchQuery={searchQuery} onBookClick={handleBookClick} />
        )}
      </main>
    </div>
  );
}

export default App;
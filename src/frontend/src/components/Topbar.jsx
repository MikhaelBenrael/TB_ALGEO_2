const Topbar = ({ onSearch, showSearch }) => {
  return (
    <header style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px'
    }}>
      {/* SEARCH BAR (Putih) */}
      {showSearch ? (
      <div style={{ position: 'relative', width: '100%', maxWidth: '600px' }}>
        <span style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }}>🔍</span>
        
        <input 
          type="text" 
          placeholder="Cari judul buku..." 
          onChange={(e) => onSearch(e.target.value)}
          style={{
            width: '100%', padding: '14px 20px 14px 50px', borderRadius: '50px',
            border: 'none', outline: 'none', fontSize: '14px',
            
            backgroundColor: 'var(--bg-search)', 
            
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
          }}
        />
      </div>
      ) : (
          <div></div>
        )}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <img 
          src="/logos/Logo_ITB.png" 
          alt="ITB Logo" 
          style={{ height: '50px', width: 'auto' }} 
        />
      </div>
    </header>
  );
};

export default Topbar;
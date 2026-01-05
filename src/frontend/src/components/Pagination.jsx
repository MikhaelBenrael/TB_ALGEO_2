// Menerima data halaman saat ini, total halaman, dan fungsi ganti halaman
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  
  const btnStyle = {
    width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '8px', border: 'none', background: 'transparent', cursor: 'pointer',
    margin: '0 2px', fontSize: '14px', 
    color: 'var(--text-pagination)', 
    fontWeight: '500', transition: 'all 0.2s'
  };

  // Style khusus untuk tombol halaman yang sedang aktif (beda warna)
  const activeStyle = {
    ...btnStyle,
    backgroundColor: '#E5E7EB', 
    color: '#1F2937',           
    fontWeight: '700'
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px', paddingBottom: '20px' }}>
      
      {/* TOMBOL PREVIOUS (Mundur) */}
      <button 
        style={{ ...btnStyle, width: 'auto', padding: '0 10px' }} 
        disabled={currentPage === 1} // Mati jika di halaman 1
        onClick={() => onPageChange(currentPage - 1)}
      >
        &lt; Prev
      </button>

      {/* [PAGINASI - LOGIKA RENDER TOMBOL]
         Kita membuat array dummy sepanjang totalPages, lalu meloop-nya.
         Tujuannya menampilkan tombol angka secara selektif.
      */}
      {[...Array(totalPages)].map((_, i) => {
        const page = i + 1; // Konversi index 0 menjadi halaman 1
        
        // Aturan: Tampilkan halaman jika:
        // 1. Ini halaman PERTAMA (1)
        // 2. Ini halaman TERAKHIR (totalPages)
        // 3. Ini halaman SEKITAR posisi kita sekarang (Halaman aktif - 1, aktif, aktif + 1)
        if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
          return (
             <button
              key={page}
              style={currentPage === page ? activeStyle : btnStyle} // Highlight jika aktif
              onClick={() => onPageChange(page)} // Panggil fungsi ganti halaman
            >
              {page}
            </button>
          );
        } 
        // Aturan Ellipsis (...):
        // Jika ada lonjakan angka (misal dari 1 langsung ke 5), tampilkan titik-titik.
        else if (page === currentPage - 2 || page === currentPage + 2) {
          return <span key={page} style={{ alignSelf: 'center', margin: '0 5px', color: 'var(--text-pagination)' }}>...</span>;
        }
        
        // Jika tidak memenuhi syarat, jangan tampilkan apa-apa (null)
        return null;
      })}

      {/* TOMBOL NEXT (Maju) */}
      <button 
        style={{ ...btnStyle, width: 'auto', padding: '0 10px' }}
        disabled={currentPage === totalPages} // Mati jika di halaman terakhir
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next &gt;
      </button>
    </div>
  );
};

export default Pagination;
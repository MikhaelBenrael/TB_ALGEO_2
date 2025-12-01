const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const btnStyle = {
    width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '8px', border: 'none', background: 'transparent', cursor: 'pointer',
    margin: '0 2px', fontSize: '14px', 
    
    color: 'var(--text-pagination)', 
    
    fontWeight: '500', transition: 'all 0.2s'
  };

  const activeStyle = {
    ...btnStyle,
    backgroundColor: '#E5E7EB', 
    color: '#1F2937',           
    fontWeight: '700'
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px', paddingBottom: '20px' }}>
      <button 
        style={{ ...btnStyle, width: 'auto', padding: '0 10px' }} 
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        &lt; Prev
      </button>

      {[...Array(totalPages)].map((_, i) => {
        const page = i + 1;
        if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
          return (
             <button
              key={page}
              style={currentPage === page ? activeStyle : btnStyle}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          );
        } else if (page === currentPage - 2 || page === currentPage + 2) {
          return <span key={page} style={{ alignSelf: 'center', margin: '0 5px', color: 'var(--text-pagination)' }}>...</span>;
        }
        return null;
      })}

      <button 
        style={{ ...btnStyle, width: 'auto', padding: '0 10px' }}
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next &gt;
      </button>
    </div>
  );
};

export default Pagination;
const IconHome = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
const IconImage = () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>;

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: <IconHome /> },
    { id: 'search-image', label: 'Cari via Sampul', icon: <IconImage /> },
  ];

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      backgroundColor: 'var(--sidebar-bg)', 
      height: '100vh',
      position: 'fixed',
      left: 0, top: 0,
      color: 'white',
      padding: '30px 20px',
      boxSizing: 'border-box',
      display: 'flex', flexDirection: 'column'
    }}>
      
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '50px' }}>
        
        <div style={{ marginBottom: '16px' }}>
           <img 
             src="/logos/AU_library.png" 
             alt="AU Logo"
             style={{ 
               width: '80px', 
               height: '80px', 
               objectFit: 'cover', 
               borderRadius: '24px',
               backgroundColor: 'white' 
             }} 
           />
        </div>

        <h2 style={{ fontSize: '18px', fontWeight: '600', letterSpacing: '1px', margin: 0, color: 'white' }}>
          AU LIBRARY
        </h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 16px', borderRadius: '12px', cursor: 'pointer',
                backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: isActive ? 'white' : '#9CA3AF',
                fontWeight: isActive ? '500' : '400',
                transition: 'all 0.2s'
              }}
            >
              {item.icon}
              <span style={{ fontSize: '14px' }}>{item.label}</span>
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
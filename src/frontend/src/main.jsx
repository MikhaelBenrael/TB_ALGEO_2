// Import Mode Ketat React (untuk cek error saat development).
import { StrictMode } from 'react'
// Import fungsi createRoot untuk merender aplikasi di browser modern.
import { createRoot } from 'react-dom/client'
// Import file CSS global. Semua style di sini berlaku untuk seluruh aplikasi.
import './index.css'
// Import komponen induk (Root Component) kita.
import App from './App.jsx'

// [BARIS 12] Mencari elemen <div> dengan id="root" di file index.html.
// Di sinilah aplikasi React akan "ditanam".
createRoot(document.getElementById('root')).render(
  // [BARIS 13] StrictMode adalah alat bantu developer untuk mendeteksi potensi masalah (hanya jalan di dev mode).
  <StrictMode>
    {/* [BARIS 14] Tampilkan Komponen App. Inilah awal mula tampilan website muncul. */}
    <App />
  </StrictMode>,
)
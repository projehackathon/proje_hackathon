import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { pull, startSync } from './services/remoteStore.js'

// Önce veritabanındaki verileri çek (en çok 1,5 sn bekle), sonra arayüzü aç; ardından arka planda eşitle.
Promise.race([pull(), new Promise((r) => setTimeout(r, 1500))]).finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  startSync()
})

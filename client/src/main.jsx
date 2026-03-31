import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          fontFamily: 'var(--font-body)',
          fontSize: '0.9rem',
        },
        success: { iconTheme: { primary: '#00d4aa', secondary: '#000' } },
        error: { iconTheme: { primary: '#ff6b6b', secondary: '#fff' } },
      }}
    />
  </React.StrictMode>,
)

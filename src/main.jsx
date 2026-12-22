import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Visitors arriving from other sites (e.g. ChatGPT adds ?utm_source=chatgpt.com) carry
// utm_* tags in the address bar, which then spread whenever the page is copied or shared.
// Drop them before the app starts — keeping the path, any other parameters and the #section.
try {
  const url = new URL(window.location.href)
  const tags = [...url.searchParams.keys()].filter((k) => /^utm_/i.test(k))
  if (tags.length) {
    tags.forEach((k) => url.searchParams.delete(k))
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  }
} catch { /* leave the URL as it is */ }

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

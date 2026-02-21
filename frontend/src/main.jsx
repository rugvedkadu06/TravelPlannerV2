import { StrictMode } from 'react'
import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import TripGenie from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TripGenie />
  </StrictMode>,
)

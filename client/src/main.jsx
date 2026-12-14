import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/variables.css'
import './styles/global.css'
import App from './App.jsx'
import EstimateProvider from './context/EstimateProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <EstimateProvider>
        <App />
      </EstimateProvider>
    </BrowserRouter>
  </StrictMode>,
)
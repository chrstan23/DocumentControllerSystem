import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.jsx'
import AuthProvider from './auth/AuthProvider.jsx'
import PromptsProvider from './prompts/PromptsProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <PromptsProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </PromptsProvider>
    </BrowserRouter>
  </StrictMode>
);

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../src/servicios/AuthContext.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
    <App />
          <Toaster  // Agrega esto para mostrar toasts
        position="top-right"  // Posición del toast
        reverseOrder={false}
        toastOptions={{
          duration: 3000,  // Duración en milisegundos
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </AuthProvider>
  </StrictMode>,
)

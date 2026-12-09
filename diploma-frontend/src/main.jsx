import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ColorSettingsProvider } from './context/ColorSettingsContext.jsx'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <ColorSettingsProvider>
                    <App />
                </ColorSettingsProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
)
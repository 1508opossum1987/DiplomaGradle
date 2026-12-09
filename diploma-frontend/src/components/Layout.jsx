import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import '../styles/layout.css'

export default function Layout({ children }) {
    const { user, refreshUser } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await axios.post('/logout', null, {
                withCredentials: true,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            })
        } catch (err) {
            console.error('Logout error:', err.response?.status)
        } finally {
            await refreshUser()
            navigate('/login')
        }
    }

    return (
        <div className="app-layout">
            <header className="site-header">
                <div className="app-container header-content">
                    <div className="site-logo">Инфоцентр предприятия</div>
                    {user && (
                        <div className="user-info">
                            <span>{user.name} ({user.role})</span>
                            {user.role === 'ADMIN' && (
                                <button onClick={() => navigate('/admin')} className="logout-btn">
                                    Админка
                                </button>
                            )}
                            <button onClick={() => navigate('/settings')} className="logout-btn">
                                Настройки
                            </button>
                            <button onClick={handleLogout} className="logout-btn">
                                Выйти
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <main className="main-content">
                <div className="app-container page-content">
                    {children}
                </div>
            </main>

            <footer className="site-footer">
                <div className="app-container footer-content">
                    <span>Developed by A.Krokhmall © 2026</span>
                </div>
            </footer>
        </div>
    )
}
import { useNavigate } from 'react-router-dom'
import '../styles/admin.css'

export default function AdminPage() {
    const navigate = useNavigate()

    return (
        <div className="admin-page">
            <div className="page-nav">
                <button className="page-nav__home" onClick={() => navigate('/')}>На главную</button>
            </div>

            <h1>Админка</h1>
            <div className="admin-panels">
                <div className="admin-panel">
                    <h3>Управление показателями</h3>
                    <p>Блоки, показатели, значения показателей.</p>
                    <button className="btn-admin" onClick={() => navigate('/admin/blocks')}>
                        Перейти
                    </button>
                </div>
                <div className="admin-panel">
                    <h3>Управление пользователями</h3>
                    <p>Создание, редактирование, блокировка пользователей.</p>
                    <button className="btn-admin" onClick={() => navigate('/admin/users')}>
                        Перейти
                    </button>
                </div>
            </div>
        </div>
    )
}
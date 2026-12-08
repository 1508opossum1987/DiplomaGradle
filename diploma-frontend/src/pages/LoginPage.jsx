import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import '../styles/login.css'

export default function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    const { refreshUser } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setSubmitting(true)
        try {
            const body = new URLSearchParams()
            body.append('username', username)
            body.append('password', password)

            await axios.post('/login', body, {
                withCredentials: true,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            })
            await refreshUser()
            navigate('/')

            await refreshUser()
            navigate('/')
        } catch (err) {
            setError('Неверный логин или пароль')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="login-wrapper">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>Вход</h1>

                <div className="login-field">
                    <label>Логин</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div className="login-field">
                    <label>Пароль</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {error && <div className="login-error">{error}</div>}

                <button type="submit" className="login-btn" disabled={submitting}>
                    {submitting ? 'Вход...' : 'Войти'}
                </button>
            </form>
        </div>
    )
}
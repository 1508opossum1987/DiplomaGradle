import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    getAllUsers, getAllRoles, createUser, deleteUserByUsername,
    changeEnabledUser, updateUser
} from '../api/userApi'
import { useAuth } from '../context/AuthContext'
import '../styles/admin.css'

const emptyForm = {
    username: '',
    password: '',
    name: '',
    email: '',
    roleId: '',
    enabled: true
}

export default function AdminUsersPage() {
    const navigate = useNavigate()
    const { user: currentUser } = useAuth()

    const [users, setUsers] = useState([])
    const [roles, setRoles] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [actionMessage, setActionMessage] = useState(null)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingUser, setEditingUser] = useState(null)
    const [form, setForm] = useState(emptyForm)

    const loadData = async () => {
        setLoading(true)
        try {
            const [usersData, rolesData] = await Promise.all([
                getAllUsers(),
                getAllRoles()
            ])
            setUsers(usersData)
            setRoles(rolesData)
            setError(null)
        } catch (err) {
            setError('Не удалось загрузить пользователей.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const openCreateModal = () => {
        setEditingUser(null)
        setForm(emptyForm)
        setIsModalOpen(true)
        setActionMessage(null)
    }

    const openEditModal = (user) => {
        setEditingUser(user)
        setForm({
            username: user.username,
            password: '',
            name: user.name,
            email: user.email,
            roleId: user.role.id,
            enabled: user.enabled
        })
        setIsModalOpen(true)
        setActionMessage(null)
    }

    const handleDelete = async (username) => {
        if (username === currentUser?.username) {
            setActionMessage({ type: 'error', text: 'Нельзя удалить свою учётную запись.' })
            return
        }
        if (!window.confirm(`Удалить пользователя ${username}?`)) return
        try {
            await deleteUserByUsername(username)
            setActionMessage({ type: 'success', text: 'Пользователь удалён.' })
            loadData()
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Ошибка удаления.' })
        }
    }

    const handleToggleEnabled = async (username) => {
        try {
            await changeEnabledUser(username)
            setActionMessage({ type: 'success', text: 'Статус изменён.' })
            loadData()
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Ошибка изменения статуса.' })
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setActionMessage(null)

        try {
            const role = roles.find(r => r.id === Number(form.roleId))
            if (!role) {
                setActionMessage({ type: 'error', text: 'Выберите роль.' })
                return
            }

            const payload = {
                username: form.username,
                password: form.password,
                name: form.name,
                email: form.email,
                role: role,
                enabled: form.enabled
            }

            if (editingUser) {
                await updateUser(editingUser.username, payload)
                setActionMessage({ type: 'success', text: 'Пользователь обновлён.' })
            } else {
                await createUser(payload)
                setActionMessage({ type: 'success', text: 'Пользователь создан.' })
            }
            setIsModalOpen(false)
            setForm(emptyForm)
            setEditingUser(null)
            loadData()
        } catch (err) {
            const status = err.response?.status
            if (status === 409) setActionMessage({ type: 'error', text: 'Пользователь с такими данными уже существует.' })
            else if (status === 400) setActionMessage({ type: 'error', text: 'Некорректные данные.' })
            else setActionMessage({ type: 'error', text: 'Ошибка сохранения.' })
        }
    }

    return (
        <div className="admin-page">
            <div className="page-nav">
                <button className="page-nav__back" onClick={() => navigate('/admin')}>← Назад в админку</button>
                <button className="page-nav__home" onClick={() => navigate('/')}>На главную</button>
            </div>

            <h1>Управление пользователями</h1>

            <div className="admin-toolbar">
                <button className="btn-admin" onClick={openCreateModal}>
                    Добавить пользователя
                </button>
            </div>

            {actionMessage && (
                <div className={`action-message action-message--${actionMessage.type}`}>
                    {actionMessage.text}
                </div>
            )}

            {error && <div className="admin-error">{error}</div>}

            {loading ? (
                <p>Загрузка...</p>
            ) : (
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>Логин</th>
                        <th>Имя</th>
                        <th>Email</th>
                        <th>Роль</th>
                        <th>Статус</th>
                        <th>Действия</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map(u => (
                        <tr key={u.username}>
                            <td>{u.username}</td>
                            <td>{u.name}</td>
                            <td>{u.email}</td>
                            <td>{u.role?.name}</td>
                            <td>
                  <span className={`status-badge ${u.enabled ? 'status-badge--active' : 'status-badge--blocked'}`}>
                    {u.enabled ? 'Активен' : 'Заблокирован'}
                  </span>
                            </td>
                            <td className="admin-table__actions">
                                <button
                                    className="btn-admin btn-admin--secondary"
                                    onClick={() => openEditModal(u)}
                                >
                                    Редактировать
                                </button>
                                <button
                                    className="btn-admin btn-admin--warning"
                                    onClick={() => handleToggleEnabled(u.username)}
                                >
                                    {u.enabled ? 'Забанить' : 'Разбанить'}
                                </button>
                                <button
                                    className="btn-delete"
                                    onClick={() => handleDelete(u.username)}
                                    disabled={u.username === currentUser?.username}
                                >
                                    Удалить
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: 700 }}>
                        <h3>{editingUser ? 'Редактировать пользователя' : 'Добавить пользователя'}</h3>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-row">
                                <div className="modal-field">
                                    <label>Логин</label>
                                    <input
                                        type="text"
                                        value={form.username}
                                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="modal-field">
                                    <label>Имя</label>
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="modal-row">
                                <div className="modal-field">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="modal-field">
                                    <label>Пароль</label>
                                    <input
                                        type="password"
                                        value={form.password}
                                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                                        placeholder={editingUser ? 'Оставьте пустым, чтобы не менять' : ''}
                                        required={!editingUser}
                                    />
                                </div>
                            </div>

                            <div className="modal-row">
                                <div className="modal-field">
                                    <label>Роль</label>
                                    <select
                                        value={form.roleId}
                                        onChange={(e) => setForm({ ...form, roleId: e.target.value })}
                                        required
                                    >
                                        <option value="">— выберите —</option>
                                        {roles.map(r => (
                                            <option key={r.id} value={r.id}>{r.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="modal-field">
                                    <label>Статус</label>
                                    <select
                                        value={form.enabled ? 'true' : 'false'}
                                        onChange={(e) => setForm({ ...form, enabled: e.target.value === 'true' })}
                                    >
                                        <option value="true">Активен</option>
                                        <option value="false">Заблокирован</option>
                                    </select>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setIsModalOpen(false)}
                                >
                                    Отмена
                                </button>
                                <button type="submit" className="btn-save">
                                    Сохранить
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
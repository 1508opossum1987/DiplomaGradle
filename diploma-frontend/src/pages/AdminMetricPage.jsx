import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMetricById } from '../api/metricsApi.js'
import { getMetricValuesByMetricId, deleteMetricValue } from '../api/metricValuesApi.js'
import MetricValueForm from '../components/MetricValueForm.jsx'
import { useAuth } from '../context/AuthContext'
import '../styles/metric-page.css'

export default function AdminMetricPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [metric, setMetric] = useState(null)
    const [values, setValues] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [actionMessage, setActionMessage] = useState(null)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingValue, setEditingValue] = useState(null)

    useEffect(() => {
        if (user && user.role !== 'ADMIN') {
            navigate('/')
        }
    }, [user, navigate])

    const loadData = async () => {
        setLoading(true)
        try {
            const [metricData, valuesData] = await Promise.all([
                getMetricById(id),
                getMetricValuesByMetricId(id).catch(() => [])
            ])

            setMetric(metricData)
            const sortedValues = [...valuesData].sort((a, b) => {
                if (a.year !== b.year) return b.year - a.year
                return b.month - a.month
            })
            setValues(sortedValues)
            setError(null)
        } catch (err) {
            setError('Не удалось загрузить данные метрики.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        let cancelled = false
        if (!cancelled) loadData()
        return () => { cancelled = true }
    }, [id])

    const handleOpenCreate = () => {
        setEditingValue(null)
        setIsModalOpen(true)
    }

    const handleOpenEdit = (val) => {
        setEditingValue(val)
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setEditingValue(null)
    }

    const handleSuccess = () => {
        handleCloseModal()
        loadData()
    }

    const handleDelete = async (valueId) => {
        if (!window.confirm('Удалить значение?')) return
        try {
            await deleteMetricValue(valueId)
            setActionMessage({ type: 'success', text: 'Значение удалено.' })
            await loadData()
        } catch (err) {
            const status = err.response?.status
            if (status === 403) setActionMessage({ type: 'error', text: 'Нет прав.' })
            else setActionMessage({ type: 'error', text: 'Ошибка удаления.' })
        }
    }

    if (loading) return <div className="metric-page-status">Загрузка данных...</div>
    if (error) return <div className="metric-page-status metric-page-status--error">{error}</div>
    if (!metric) return <div className="metric-page-status">Метрика не найдена</div>

    return (
        <div className="metric-page">
            <div className="page-nav">
                <button className="page-nav__back" onClick={() => navigate('/admin/blocks')}>← Назад в админку</button>
                <button className="page-nav__home" onClick={() => navigate('/')}>На главную</button>
            </div>

            <div className="metric-page__header">
                <h1 className="metric-page__title">{metric.metricName} ({metric.unit})</h1>
            </div>

            <div className="metric-page__toolbar">
                <button className="btn-add" onClick={handleOpenCreate}>
                    Добавить значение
                </button>
            </div>

            {actionMessage && (
                <div className={`action-message action-message--${actionMessage.type}`}>
                    {actionMessage.text}
                </div>
            )}

            <div className="metric-page__table-wrapper">
                <table className="metric-history-table">
                    <thead>
                    <tr>
                        <th>Год</th>
                        <th>Месяц</th>
                        <th className="num-cell">План</th>
                        <th className="num-cell">Факт</th>
                        <th>Кто изменил</th>
                        <th>Когда</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {values.length === 0 ? (
                        <tr>
                            <td colSpan="7" style={{ textAlign: 'center' }}>Нет данных</td>
                        </tr>
                    ) : (
                        values.map((val) => (
                            <tr key={val.id}>
                                <td>{val.year}</td>
                                <td>{val.month}</td>
                                <td className="num-cell">{val.plan ?? '—'}</td>
                                <td className="num-cell">{val.fact ?? '—'}</td>
                                <td>{val.updatedBy ?? '—'}</td>
                                <td>{val.updatedAt ? val.updatedAt.replace('T', ' ').substring(0, 16) : '—'}</td>
                                <td className="action-cell">
                                    <button
                                        className="btn-edit-small"
                                        onClick={() => handleOpenEdit(val)}
                                    >
                                        Редактировать
                                    </button>
                                    <button
                                        className="btn-delete-small"
                                        onClick={() => handleDelete(val.id)}
                                    >
                                        Удалить
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <MetricValueForm
                    value={editingValue}
                    metricId={id}
                    metricType={metric.type}
                    values={values}
                    onClose={handleCloseModal}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    )
}
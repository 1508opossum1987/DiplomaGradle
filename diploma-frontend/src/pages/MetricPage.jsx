import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMetricById } from '../api/metricsApi.js'
import { getMetricValuesByMetricId } from '../api/metricValuesApi.js'
import MetricValueForm from '../components/MetricValueForm.jsx'
import '../styles/metric-page.css'

export default function MetricPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [metric, setMetric] = useState(null)
    const [values, setValues] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingValue, setEditingValue] = useState(null)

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

    if (loading) return <div className="metric-page-status">Загрузка данных...</div>
    if (error) return <div className="metric-page-status metric-page-status--error">{error}</div>
    if (!metric) return <div className="metric-page-status">Метрика не найдена</div>

    return (
        <div className="metric-page">
            <div className="metric-page__header">
                <h1 className="metric-page__title">{metric.metricName} ({metric.unit})</h1>
                <button className="metric-page__back-btn" onClick={() => navigate(-1)}>
                    Назад
                </button>
            </div>

            <div className="metric-page__toolbar">
                <button className="btn-add" onClick={handleOpenCreate}>
                    Добавить значение
                </button>
            </div>

            <div className="metric-page__table-wrapper">
                <table className="metric-history-table">
                    <thead>
                    <tr>
                        <th>Год</th>
                        <th>Месяц</th>
                        <th>План</th>
                        <th>Факт</th>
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
                                        className="metric-table__btn"
                                        onClick={() => handleOpenEdit(val)}
                                    >
                                        Редактировать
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
                    onClose={handleCloseModal}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    )
}
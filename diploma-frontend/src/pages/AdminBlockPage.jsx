import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBlockById } from '../api/blocksApi'
import { getAllMetrics, deleteMetric, generateManualMetricsForMonth, generateAllMetrics } from '../api/metricsApi'
import { generateWagonsForMonth, calculateMetricsForMonth, generateWagonHistory } from '../api/wagonApi'
import { useAuth } from '../context/AuthContext'
import MetricForm from '../components/MetricForm'
import '../styles/block-page.css'

function getBlockColorClass(title) {
    const t = title.trim().toLowerCase()
    if (t.includes('безопас')) return 'block-section--safety'
    if (t.includes('качеств')) return 'block-section--quality'
    if (t.includes('производ')) return 'block-section--production'
    if (t.includes('эконом')) return 'block-section--economy'
    if (t.includes('культур')) return 'block-section--culture'
    return 'block-section--default'
}

export default function AdminBlockPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [block, setBlock] = useState(null)
    const [metrics, setMetrics] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [actionMessage, setActionMessage] = useState(null)
    const [generating, setGenerating] = useState(false)

    const [isMetricModalOpen, setIsMetricModalOpen] = useState(false)
    const [editingMetric, setEditingMetric] = useState(null)

    useEffect(() => {
        if (user && user.role !== 'ADMIN') {
            navigate('/')
        }
    }, [user, navigate])

    const loadData = async () => {
        setLoading(true)
        try {
            const blockData = await getBlockById(id)
            const allMetrics = await getAllMetrics()
            const blockMetrics = allMetrics.filter(m => m.block?.id === Number(id))
            setBlock(blockData)
            setMetrics(blockMetrics)
            setError(null)
        } catch (err) {
            setError('Не удалось загрузить данные блока.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        let cancelled = false
        if (!cancelled) loadData()
        return () => { cancelled = true }
    }, [id])

    const handleGenerateWagons = async () => {
        setGenerating(true)
        setActionMessage(null)
        try {
            const now = new Date()
            await generateWagonsForMonth(now.getFullYear(), now.getMonth() + 1)
            setActionMessage({ type: 'success', text: 'Вагоны сгенерированы.' })
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Ошибка генерации.' })
        } finally {
            setGenerating(false)
        }
    }

    const handleCalculateMetrics = async () => {
        setGenerating(true)
        setActionMessage(null)
        try {
            const now = new Date()
            await calculateMetricsForMonth(now.getFullYear(), now.getMonth() + 1)
            setActionMessage({ type: 'success', text: 'Показатели пересчитаны.' })
            await loadData()
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Ошибка пересчёта.' })
        } finally {
            setGenerating(false)
        }
    }

    const handleGenerateManualMetrics = async () => {
        setGenerating(true)
        setActionMessage(null)
        try {
            const now = new Date()
            await generateManualMetricsForMonth(now.getFullYear(), now.getMonth() + 1)
            setActionMessage({ type: 'success', text: 'Ручные показатели сгенерированы.' })
            await loadData()
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Ошибка генерации.' })
        } finally {
            setGenerating(false)
        }
    }

    const handleGenerateAll = async () => {
        setGenerating(true)
        setActionMessage(null)
        try {
            await generateWagonHistory()
            await generateAllMetrics()
            setActionMessage({ type: 'success', text: 'Все данные сгенерированы за 2024-01 … 2026-12.' })
            await loadData()
        } catch (err) {
            setActionMessage({
                type: 'error',
                text: 'Ошибка генерации: ' + (err.response?.data || err.message),
            })
        } finally {
            setGenerating(false)
        }
    }

    const handleDeleteMetric = async (metricId) => {
        if (!window.confirm('Удалить показатель?')) return
        try {
            await deleteMetric(metricId)
            setActionMessage({ type: 'success', text: 'Показатель удален.' })
            await loadData()
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Ошибка удаления.' })
        }
    }

    const handleMetricModalSuccess = () => {
        setIsMetricModalOpen(false)
        setEditingMetric(null)
        loadData()
    }

    if (loading) return <div className="block-page-status">Загрузка данных...</div>
    if (error) return <div className="block-page-status block-page-status--error">{error}</div>
    if (!block) return <div className="block-page-status">Блок не найден</div>

    const colorClass = getBlockColorClass(block.title)

    return (
        <div className="block-page">
            <div className="page-nav">
                <button className="page-nav__back" onClick={() => navigate('/admin/blocks')}>← Назад в админку</button>
                <button className="page-nav__home" onClick={() => navigate('/')}>На главную</button>
            </div>

            <div className={`block-section ${colorClass}`} style={{ marginBottom: '30px' }}>
                <div className="block-section__header">
                    <h1 className="block-section__title">{block.title}</h1>
                </div>
            </div>

            <div className="block-page__admin-actions" style={{ marginBottom: '20px' }}>
                <button type="button" className="btn-generate" onClick={handleGenerateWagons} disabled={generating}>
                    {generating ? '...' : 'Сгенерировать вагоны (месяц)'}
                </button>
                <button type="button" className="btn-calculate" onClick={handleCalculateMetrics} disabled={generating}>
                    {generating ? '...' : 'Пересчитать показатели (месяц)'}
                </button>
                <button type="button" className="btn-generate-manual" onClick={handleGenerateManualMetrics} disabled={generating}>
                    {generating ? '...' : 'Сгенерировать ручные (месяц)'}
                </button>
                <button type="button" className="btn-generate-all" onClick={handleGenerateAll} disabled={generating}>
                    {generating ? '...' : 'Сгенерировать всё'}
                </button>
            </div>

            {actionMessage && (
                <div className={`action-message action-message--${actionMessage.type}`}>
                    {actionMessage.text}
                </div>
            )}

            <div className="metric-page__toolbar">
                <button className="btn-add" onClick={() => { setEditingMetric(null); setIsMetricModalOpen(true) }}>
                    Добавить показатель
                </button>
            </div>

            <div className="block-page__table-wrapper">
                <table className="block-metrics-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Название</th>
                        <th>Ед. изм.</th>
                        <th>Тип</th>
                        <th className="num-cell">Min</th>
                        <th className="num-cell">Max</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {metrics.map(metric => (
                        <tr key={metric.id}>
                            <td>{metric.id}</td>
                            <td>{metric.metricName}</td>
                            <td>{metric.unit}</td>
                            <td>{metric.type}</td>
                            <td className="num-cell">{metric.minValue ?? '—'}</td>
                            <td className="num-cell">{metric.maxValue ?? '—'}</td>
                            <td className="action-cell">
                                <button
                                    className="metric-table__btn"
                                    onClick={() => navigate(`/admin/metric/${metric.id}`)}
                                >
                                    Значения
                                </button>
                                <button
                                    className="btn-edit-small"
                                    onClick={() => { setEditingMetric(metric); setIsMetricModalOpen(true) }}
                                >
                                    Редактировать
                                </button>
                                <button
                                    className="btn-delete-small"
                                    onClick={() => handleDeleteMetric(metric.id)}
                                >
                                    Удалить
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {isMetricModalOpen && (
                <MetricForm
                    blockId={id}
                    metric={editingMetric}
                    onClose={() => { setIsMetricModalOpen(false); setEditingMetric(null) }}
                    onSuccess={handleMetricModalSuccess}
                />
            )}
        </div>
    )
}
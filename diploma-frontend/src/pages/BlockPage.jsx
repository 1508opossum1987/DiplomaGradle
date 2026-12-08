import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBlockById } from '../api/blocksApi'
import { getAllMetrics } from '../api/metricsApi'
import { getMetricValuesByMetricId } from '../api/metricValuesApi'
import { generateWagonsForMonth, calculateMetricsForMonth } from '../api/wagonApi'
import { useAuth } from '../context/AuthContext'
import { generateManualMetricsForMonth } from '../api/metricsApi.js'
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

export default function BlockPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()
    const isAdmin = user?.role === 'ADMIN'

    const [block, setBlock] = useState(null)
    const [metricsData, setMetricsData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const [generating, setGenerating] = useState(false)
    const [actionMessage, setActionMessage] = useState(null)

    const currentDate = new Date()
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear())
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1)

    const [generatingManual, setGeneratingManual] = useState(false)

    const loadData = async () => {
        setLoading(true)
        try {
            const blockData = await getBlockById(id)
            const allMetrics = await getAllMetrics()

            const blockMetrics = allMetrics.filter(m => m.block?.id === Number(id))

            const metricsWithValues = await Promise.all(
                blockMetrics.map(async (metric) => {
                    try {
                        const values = await getMetricValuesByMetricId(metric.id)
                        return { ...metric, values: values || [] }
                    } catch {
                        return { ...metric, values: [] }
                    }
                })
            )

            setBlock(blockData)
            setMetricsData(metricsWithValues)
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
            await generateWagonsForMonth(selectedYear, selectedMonth)
            setActionMessage({ type: 'success', text: 'Вагоны сгенерированы.' })
        } catch (err) {
            const status = err.response?.status
            if (status === 403) setActionMessage({ type: 'error', text: 'Нет прав (только для ADMIN).' })
            else if (status === 400) setActionMessage({ type: 'error', text: 'Период недопустим (только текущий или предыдущий месяц).' })
            else setActionMessage({ type: 'error', text: 'Ошибка генерации.' })
        } finally {
            setGenerating(false)
        }
    }

    const handleCalculateMetrics = async () => {
        setGenerating(true)
        setActionMessage(null)
        try {
            await calculateMetricsForMonth(selectedYear, selectedMonth)
            setActionMessage({ type: 'success', text: 'Показатели пересчитаны.' })
            await loadData()
        } catch (err) {
            const status = err.response?.status
            if (status === 403) setActionMessage({ type: 'error', text: 'Нет прав (только для ADMIN).' })
            else setActionMessage({ type: 'error', text: 'Ошибка пересчёта.' })
        } finally {
            setGenerating(false)
        }
    }

    const handleGenerateManualMetrics = async () => {
        setGeneratingManual(true)
        setActionMessage(null)
        try {
            await generateManualMetricsForMonth(selectedYear, selectedMonth)
            setActionMessage({ type: 'success', text: 'Ручные показатели сгенерированы.' })
            await loadData()
        } catch (err) {
            const status = err.response?.status
            if (status === 403) setActionMessage({ type: 'error', text: 'Нет прав (только для ADMIN).' })
            else if (status === 400) setActionMessage({ type: 'error', text: 'Период недопустим (только текущий или предыдущий месяц).' })
            else setActionMessage({ type: 'error', text: 'Ошибка генерации ручных показателей.' })
        } finally {
            setGeneratingManual(false)
        }
    }

    if (loading) return <div className="block-page-status">Загрузка данных...</div>
    if (error) return <div className="block-page-status block-page-status--error">{error}</div>
    if (!block) return <div className="block-page-status">Блок не найден</div>

    const colorClass = getBlockColorClass(block.title)

    const years = Array.from({ length: 10 }, (_, i) => currentDate.getFullYear() - i)
    const months = [
        { value: 1, label: 'Январь' }, { value: 2, label: 'Февраль' },
        { value: 3, label: 'Март' }, { value: 4, label: 'Апрель' },
        { value: 5, label: 'Май' }, { value: 6, label: 'Июнь' },
        { value: 7, label: 'Июль' }, { value: 8, label: 'Август' },
        { value: 9, label: 'Сентябрь' }, { value: 10, label: 'Октябрь' },
        { value: 11, label: 'Ноябрь' }, { value: 12, label: 'Декабрь' }
    ]

    return (
        <div className="block-page">
            <button className="block-page__back-btn" onClick={() => navigate('/')}>
                ← На главную
            </button>

            <div className={`block-section ${colorClass}`} style={{ marginBottom: '30px' }}>
                <div className="block-section__header">
                    <h1 className="block-section__title">{block.title}</h1>
                </div>
            </div>

            <div className="block-page__filters">
                <div className="filter-group">
                    <label>Год</label>
                    <input
                        type="number"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        min="2024"
                    />
                </div>
                <div className="filter-group">
                    <label>Месяц</label>
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    >
                        {months.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                </div>

                {isAdmin && (
                    <div className="block-page__admin-actions">
                        <button
                            type="button"
                            className="btn-generate"
                            onClick={handleGenerateWagons}
                            disabled={generating}
                        >
                            {generating ? '...' : 'Сгенерировать вагоны'}
                        </button>
                        <button
                            type="button"
                            className="btn-calculate"
                            onClick={handleCalculateMetrics}
                            disabled={generating}
                        >
                            {generating ? '...' : 'Пересчитать показатели'}
                        </button>
                        <button
                            type="button"
                            className="btn-generate-manual"
                            onClick={handleGenerateManualMetrics}
                            disabled={generating || generatingManual}
                        >
                            {generatingManual ? '...' : 'Сгенерировать ручные'}
                        </button>
                    </div>
                )}
            </div>

            {actionMessage && (
                <div className={`action-message action-message--${actionMessage.type}`}>
                    {actionMessage.text}
                </div>
            )}

            <div className="block-page__table-wrapper">
                <table className="block-metrics-table">
                    <thead>
                    <tr>
                        <th>Показатель</th>
                        <th>Ед. изм.</th>
                        <th className="num-cell">План</th>
                        <th className="num-cell">Факт</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {metricsData.map(metric => {
                        const periodValue = metric.values.find(v => v.year === selectedYear && v.month === selectedMonth)
                        return (
                            <tr key={metric.id}>
                                <td>{metric.metricName}</td>
                                <td>{metric.unit}</td>
                                <td className="num-cell">{periodValue?.plan ?? '—'}</td>
                                <td className="num-cell">{periodValue?.fact ?? '—'}</td>
                                <td className="action-cell">
                                    <button
                                        className="metric-table__btn"
                                        onClick={() => navigate(`/metric/${metric.id}`)}
                                    >
                                        Подробнее
                                    </button>
                                </td>
                            </tr>
                        )
                    })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
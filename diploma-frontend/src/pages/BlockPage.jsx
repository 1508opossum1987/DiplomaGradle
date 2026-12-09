import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBlockById } from '../api/blocksApi'
import { getAllMetrics } from '../api/metricsApi'
import { getMetricValuesByMetricId } from '../api/metricValuesApi'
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

    const [block, setBlock] = useState(null)
    const [metricsData, setMetricsData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const currentDate = new Date()
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear())
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1)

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

    if (loading) return <div className="block-page-status">Загрузка данных...</div>
    if (error) return <div className="block-page-status block-page-status--error">{error}</div>
    if (!block) return <div className="block-page-status">Блок не найден</div>

    const colorClass = getBlockColorClass(block.title)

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
            <div className="page-nav">
                <button className="page-nav__back" onClick={() => navigate(-1)}>← Назад</button>
                <button className="page-nav__home" onClick={() => navigate('/')}>На главную</button>
            </div>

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
            </div>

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
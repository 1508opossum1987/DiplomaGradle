import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllBlocks } from '../api/blocksApi'
import { getAllMetrics } from '../api/metricsApi.js'
import { getMetricValuesByMetricId } from '../api/metricValuesApi'
import MetricTable from '../components/MetricTable'
import { useColorSettings } from '../context/ColorSettingsContext'
import '../styles/dashboard.css'

export default function Dashboard() {
    const [blocksData, setBlocksData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const navigate = useNavigate()
    const { getColorsForBlock } = useColorSettings()

    useEffect(() => {
        let cancelled = false
        const load = async () => {
            setLoading(true)
            try {
                const [blocks, metrics] = await Promise.all([
                    getAllBlocks(),
                    getAllMetrics(),
                ])

                const metricsWithValuesPromises = metrics.map(async (metric) => {
                    try {
                        const values = await getMetricValuesByMetricId(metric.id)
                        if (!Array.isArray(values)) {
                            return { metric, latestValue: null, allValues: [] }
                        }
                        const sortedValues = [...values].sort((a, b) => {
                            if (a.year !== b.year) return b.year - a.year
                            return b.month - a.month
                        })
                        return {
                            metric,
                            latestValue: sortedValues[0] || null,
                            allValues: sortedValues,
                        }
                    } catch (err) {
                        return { metric, latestValue: null, allValues: [] }
                    }
                })

                const metricsWithValues = await Promise.all(metricsWithValuesPromises)

                if (!cancelled) {
                    const groupedData = blocks.map((block) => {
                        const blockMetrics = metricsWithValues.filter(
                            (m) => m.metric.block?.id === block.id
                        )
                        return { block, metrics: blockMetrics }
                    })
                    setBlocksData(groupedData)
                    setError(null)
                }
            } catch (err) {
                if (!cancelled) {
                    console.error('Ошибка загрузки:', err)
                    const status = err.response?.status
                    if (status === 401) setError('Не авторизован. Войдите снова.')
                    else if (status === 403) setError('Доступ запрещён.')
                    else setError('Не удалось загрузить данные. Проверьте соединение.')
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()
        return () => { cancelled = true }
    }, [])

    const getCurrentMonthYear = () => {
        const d = new Date();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${month}/${year}`;
    };

    if (loading) return <div className="dashboard-status">Загрузка данных...</div>
    if (error) return <div className="dashboard-status dashboard-status--error">{error}</div>
    if (!blocksData || blocksData.length === 0) return <div className="dashboard-status">Нет доступных блоков</div>

    return (
        <div>
            <div className="dashboard-header">
                <h1>Показатели за месяц</h1>
                <span className="dashboard-date">{getCurrentMonthYear()}</span>
            </div>
            <div className="dashboard-container">
                {blocksData.map(({ block, metrics }) => {
                    const { planColor } = getColorsForBlock(block.title)
                    return (
                        <div
                            key={block.id}
                            className="block-section"
                            style={{ borderColor: planColor }}
                        >
                            <div
                                className="block-section__header"
                                style={{ backgroundColor: planColor }}
                            >
                                <h2 className="block-section__title">{block.title}</h2>
                                <button
                                    type="button"
                                    className="block-section__btn"
                                    onClick={() => navigate(`/block/${block.id}`)}
                                >
                                    Перейти к блоку
                                </button>
                            </div>
                            <div className="block-section__body">
                                {metrics.length > 0 ? (
                                    <MetricTable metricsWithValues={metrics} blockTitle={block.title} />
                                ) : (
                                    <div className="block-placeholder">Нет показателей</div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
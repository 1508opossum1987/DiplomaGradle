import { useNavigate } from 'react-router-dom'
import Sparkline from './Sparkline'
import { useColorSettings } from '../context/ColorSettingsContext'

export default function MetricTable({ metricsWithValues, blockTitle }) {
    const navigate = useNavigate()
    const { getColorsForBlock } = useColorSettings()
    const sparkColor = getColorsForBlock(blockTitle).factColor

    return (
        <table className="metric-table">
            <colgroup>
                <col className="metric-table__col-name" />
                <col className="metric-table__col-unit" />
                <col className="metric-table__col-plan" />
                <col className="metric-table__col-fact" />
                <col className="metric-table__col-spark" />
                <col className="metric-table__col-action" />
            </colgroup>
            <thead>
            <tr>
                <th>Показатель</th>
                <th>Ед. изм.</th>
                <th className="num-cell">План</th>
                <th className="num-cell">Факт</th>
                <th>Динамика</th>
                <th className="metric-table__action"></th>
            </tr>
            </thead>
            <tbody>
            {metricsWithValues.map(({ metric, latestValue, allValues }) => (
                <tr key={metric.id}>
                    <td>{metric.metricName}</td>
                    <td>{metric.unit}</td>
                    <td className="num-cell">{latestValue?.plan ?? '—'}</td>
                    <td className="num-cell">{latestValue?.fact ?? '—'}</td>
                    <td>
                        <Sparkline data={allValues} color={sparkColor} />
                    </td>
                    <td className="metric-table__action">
                        <button
                            type="button"
                            className="metric-table__btn"
                            onClick={() => navigate(`/metric/${metric.id}`)}
                        >
                            Подробнее
                        </button>
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    )
}
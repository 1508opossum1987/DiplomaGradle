import { useNavigate } from 'react-router-dom'

export default function MetricTable({ metricsWithValues }) {
    const navigate = useNavigate()

    return (
        <table className="metric-table">
            <colgroup>
                <col className="metric-table__col-name" />
                <col className="metric-table__col-unit" />
                <col className="metric-table__col-plan" />
                <col className="metric-table__col-fact" />
                <col className="metric-table__col-action" />
            </colgroup>
            <thead>
            <tr>
                <th>Показатель</th>
                <th>Ед. изм.</th>
                <th className="metric-table__num">План</th>
                <th className="metric-table__num">Факт</th>
                <th className="metric-table__action"></th>
            </tr>
            </thead>
            <tbody>
            {metricsWithValues.map(({ metric, latestValue }) => (
                <tr key={metric.id}>
                    <td>{metric.metricName}</td>
                    <td>{metric.unit}</td>
                    <td className="metric-table__num">{latestValue?.plan ?? '—'}</td>
                    <td className="metric-table__num">{latestValue?.fact ?? '—'}</td>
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
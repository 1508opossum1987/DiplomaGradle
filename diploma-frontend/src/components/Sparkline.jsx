import { LineChart, Line, ResponsiveContainer } from 'recharts'

export default function Sparkline({ data, color = '#0d6efd' }) {
    if (!data || data.length < 2) {
        return <span style={{ color: '#adb5bd', fontSize: '0.85rem' }}>—</span>
    }

    const chartData = [...data]
        .sort((a, b) => {
            if (a.year !== b.year) return a.year - b.year
            return a.month - b.month
        })
        .map((v) => ({ value: v.fact ?? 0 }))

    return (
        <ResponsiveContainer width={100} height={30}>
            <LineChart data={chartData}>
                <Line
                    type="monotone"
                    dataKey="value"
                    stroke={color}
                    strokeWidth={2}
                    dot={false}
                />
            </LineChart>
        </ResponsiveContainer>
    )
}
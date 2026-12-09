import { useState } from 'react'
import {
    ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend,
} from 'recharts'

function calcTrend(data, key) {
    const n = data.length
    if (n < 2) return data.map(() => null)

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0
    data.forEach((d, i) => {
        const y = d[key] ?? 0
        sumX += i
        sumY += y
        sumXY += i * y
        sumX2 += i * i
    })

    const denom = n * sumX2 - sumX * sumX
    if (denom === 0) return data.map(() => null)

    const a = (n * sumXY - sumX * sumY) / denom
    const b = (sumY - a * sumX) / n

    return data.map((_, i) => Number((a * i + b).toFixed(2)))
}

function CustomLegend({ payload }) {
    if (!payload || payload.length === 0) return null

    return (
        <ul
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 20,
                listStyle: 'none',
                padding: 0,
                margin: '10px 0 0',
            }}
        >
            {payload.map((entry, index) => {
                const isBar = entry.type === 'rect'
                const isDashed = entry.payload?.strokeDasharray === '5 5'
                return (
                    <li
                        key={`legend-${index}`}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: '0.9rem',
                        }}
                    >
                        {isBar ? (
                            <span
                                style={{
                                    display: 'inline-block',
                                    width: 14,
                                    height: 14,
                                    backgroundColor: entry.color,
                                    borderRadius: 2,
                                }}
                            />
                        ) : (
                            <svg width="24" height="10" style={{ display: 'inline-block' }}>
                                <line
                                    x1="0"
                                    y1="5"
                                    x2="24"
                                    y2="5"
                                    stroke={entry.color}
                                    strokeWidth="2"
                                    strokeDasharray={isDashed ? '5 5' : undefined}
                                />
                            </svg>
                        )}
                        <span>{entry.value}</span>
                    </li>
                )
            })}
        </ul>
    )
}

export default function MetricChart({
                                        values,
                                        planColor = '#adb5bd',
                                        factColor = '#8b4513',
                                    }) {
    const [showPlanBars, setShowPlanBars] = useState(true)
    const [showFactBars, setShowFactBars] = useState(true)
    const [showPlanLine, setShowPlanLine] = useState(false)
    const [showFactLine, setShowFactLine] = useState(false)
    const [showTrend, setShowTrend] = useState(false)

    if (!values || values.length === 0) return null

    const sorted = [...values].sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year
        return a.month - b.month
    })

    const chartData = sorted.map((v) => ({
        period: `${v.month}/${v.year}`,
        plan: v.plan ?? 0,
        fact: v.fact ?? 0,
    }))

    const trendFact = calcTrend(chartData, 'fact')
    chartData.forEach((d, i) => {
        d.trendFact = trendFact[i]
    })

    const legendPayload = []
    if (showPlanBars) legendPayload.push({ value: 'План (столбцы)', type: 'rect', color: planColor })
    if (showFactBars) legendPayload.push({ value: 'Факт (столбцы)', type: 'rect', color: factColor })
    if (showPlanLine) legendPayload.push({ value: 'План (линия)', type: 'line', color: planColor })
    if (showFactLine) legendPayload.push({ value: 'Факт (линия)', type: 'line', color: factColor })
    if (showTrend) legendPayload.push({ value: 'Тренд факта', type: 'line', color: factColor, payload: { strokeDasharray: '5 5' } })

    return (
        <div className="metric-chart-wrapper">
            <div className="metric-chart-controls">
                <label>
                    <input
                        type="checkbox"
                        checked={showPlanBars}
                        onChange={(e) => setShowPlanBars(e.target.checked)}
                    />
                    Столбцы плана
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={showFactBars}
                        onChange={(e) => setShowFactBars(e.target.checked)}
                    />
                    Столбцы факта
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={showPlanLine}
                        onChange={(e) => setShowPlanLine(e.target.checked)}
                    />
                    Линия плана
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={showFactLine}
                        onChange={(e) => setShowFactLine(e.target.checked)}
                    />
                    Линия факта
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={showTrend}
                        onChange={(e) => setShowTrend(e.target.checked)}
                    />
                    Тренд факта
                </label>
            </div>

            <ResponsiveContainer width="100%" height={350}>
                <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Legend content={<CustomLegend />} payload={legendPayload} />

                    {showPlanBars && <Bar dataKey="plan" fill={planColor} name="План (столбцы)" />}
                    {showFactBars && <Bar dataKey="fact" fill={factColor} name="Факт (столбцы)" />}

                    {showPlanLine && (
                        <Line
                            type="monotone"
                            dataKey="plan"
                            stroke={planColor}
                            strokeWidth={2}
                            dot={true}
                            name="План (линия)"
                        />
                    )}
                    {showFactLine && (
                        <Line
                            type="monotone"
                            dataKey="fact"
                            stroke={factColor}
                            strokeWidth={2}
                            dot={true}
                            name="Факт (линия)"
                        />
                    )}
                    {showTrend && (
                        <Line
                            type="monotone"
                            dataKey="trendFact"
                            stroke={factColor}
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={false}
                            strokeOpacity={0.7}
                            name="Тренд факта"
                        />
                    )}
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    )
}
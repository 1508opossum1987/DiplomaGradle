import { useState } from 'react'
import { createMetric, updateMetricName, updateMetricUnit, getAllMetrics, updateMetricMinMax } from '../api/metricsApi'

const METRIC_TYPES = [
    { value: 'MANUAL', label: 'Ручной' },
    { value: 'CALCULATED', label: 'Расчётный' }
]

export default function MetricForm({ blockId, metric, onClose, onSuccess }) {
    const isEdit = !!metric

    const [metricName, setMetricName] = useState(metric?.metricName ?? '')
    const [unit, setUnit] = useState(metric?.unit ?? '')
    const [type, setType] = useState(metric?.type ?? 'MANUAL')
    const [minValue, setMinValue] = useState(metric?.minValue ?? '')
    const [maxValue, setMaxValue] = useState(metric?.maxValue ?? '')

    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)

        if (!metricName.trim() || !unit.trim()) {
            setError('Заполните все обязательные поля.')
            return
        }

        setSubmitting(true)
        try {
            if (isEdit) {
                if (metricName !== metric.metricName) {
                    await updateMetricName(metric.id, metricName)
                }
                if (unit !== metric.unit) {
                    await updateMetricUnit(metric.id, unit)
                }
                await updateMetricMinMax(
                    metric.id,
                    minValue !== '' ? Number(minValue) : null,
                    maxValue !== '' ? Number(maxValue) : null
                )
            } else {
                await createMetric({
                    metricName: metricName,
                    unit: unit,
                    type: type,
                    blockId: Number(blockId)
                })
                const all = await getAllMetrics()
                const created = all.find(m => m.metricName === metricName)
                if (created && (minValue !== '' || maxValue !== '')) {
                    await updateMetricMinMax(
                        created.id,
                        minValue !== '' ? Number(minValue) : null,
                        maxValue !== '' ? Number(maxValue) : null
                    )
                }
            }
            onSuccess()
        } catch (err) {
            const status = err.response?.status
            if (status === 403) setError('У вас нет прав на это действие.')
            else if (status === 409) setError('Показатель с таким названием уже существует.')
            else if (status === 400) setError('Некорректные данные. Проверьте min/max.')
            else setError('Ошибка сохранения.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: 700 }}>
                <h3>{isEdit ? 'Редактирование показателя' : 'Добавление показателя'}</h3>

                <form onSubmit={handleSubmit}>
                    <div className="modal-row">
                        <div className="modal-field">
                            <label>Название</label>
                            <input
                                type="text"
                                value={metricName}
                                onChange={(e) => setMetricName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="modal-field">
                            <label>Единица измерения</label>
                            <input
                                type="text"
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {!isEdit && (
                        <div className="modal-field">
                            <label>Тип</label>
                            <select value={type} onChange={(e) => setType(e.target.value)}>
                                {METRIC_TYPES.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="modal-row">
                        <div className="modal-field">
                            <label>Минимум</label>
                            <input
                                type="number"
                                step="any"
                                value={minValue}
                                onChange={(e) => setMinValue(e.target.value)}
                                placeholder="необязательно"
                            />
                        </div>
                        <div className="modal-field">
                            <label>Максимум</label>
                            <input
                                type="number"
                                step="any"
                                value={maxValue}
                                onChange={(e) => setMaxValue(e.target.value)}
                                placeholder="необязательно"
                            />
                        </div>
                    </div>

                    {error && <div className="modal-error">{error}</div>}

                    <div className="modal-actions">
                        <button type="button" className="btn-cancel" onClick={onClose} disabled={submitting}>
                            Отмена
                        </button>
                        <button type="submit" className="btn-save" disabled={submitting}>
                            {submitting ? 'Сохранение...' : 'Сохранить'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
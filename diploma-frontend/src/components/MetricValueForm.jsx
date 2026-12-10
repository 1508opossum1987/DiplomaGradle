import { useState } from 'react'
import axiosInstance from '../api/axiosInstance'
import { addMetricValue } from '../api/metricValuesApi'

const MONTHS = [
    { value: 1, label: 'Январь' }, { value: 2, label: 'Февраль' },
    { value: 3, label: 'Март' }, { value: 4, label: 'Апрель' },
    { value: 5, label: 'Май' }, { value: 6, label: 'Июнь' },
    { value: 7, label: 'Июль' }, { value: 8, label: 'Август' },
    { value: 9, label: 'Сентябрь' }, { value: 10, label: 'Октябрь' },
    { value: 11, label: 'Ноябрь' }, { value: 12, label: 'Декабрь' }
]

function isValidPeriod(y, m) {
    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonth = now.getMonth() + 1
    if (y < 2024) return false
    if (y > currentYear) return false
    if (y === currentYear && m > currentMonth) return false
    return true
}

export default function MetricValueForm({ value, metricId, metricType, values, onClose, onSuccess }) {
    const isEdit = !!value
    const isCalculated = metricType === 'CALCULATED'

    const now = new Date()
    const [year, setYear] = useState(value?.year ?? now.getFullYear())
    const [month, setMonth] = useState(value?.month ?? now.getMonth() + 1)
    const [plan, setPlan] = useState(value?.plan ?? '')
    const [fact, setFact] = useState(value?.fact ?? '')
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)

        if (isCalculated) {
            setError('Расчётный показатель нельзя редактировать вручную.')
            return
        }

        if (!isEdit && !isValidPeriod(Number(year), Number(month))) {
            setError('Нельзя добавить значение за будущий период или год меньше 2024.')
            return
        }

        setSubmitting(true)

        try {
            if (isEdit) {
                await axiosInstance.patch(
                    `/metric-value/metric-value-id/${value.id}?year=${value.year}&month=${value.month}&newPlan=${plan || 0}&newFact=${fact || 0}`
                )
                onSuccess()
                return
            }

            try {
                await addMetricValue({
                    metricId: Number(metricId),
                    month: Number(month),
                    year: Number(year),
                    plan: plan ? Number(plan) : null,
                    fact: fact ? Number(fact) : null,
                    updatedBy: 'frontend'
                })
                onSuccess()
            } catch (err) {
                const status = err.response?.status
                if (status === 409) {
                    const existing = values.find(v => v.year === Number(year) && v.month === Number(month))
                    if (existing) {
                        await axiosInstance.patch(
                            `/metric-value/metric-value-id/${existing.id}?year=${existing.year}&month=${existing.month}&newPlan=${plan || 0}&newFact=${fact || 0}`
                        )
                        onSuccess()
                        return
                    }
                    setError('Значение за этот период уже существует.')
                } else if (status === 403) {
                    setError('У вас нет прав на добавление значений.')
                } else if (status === 400) {
                    setError('Значение вне допустимых границ или некорректно.')
                } else {
                    setError('Ошибка при сохранении.')
                }
            }
        } catch (err) {
            const status = err.response?.status
            if (status === 403) setError('У вас нет прав на это действие.')
            else if (status === 404) setError('Запись не найдена.')
            else setError('Ошибка при сохранении. Попробуйте позже.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>{isEdit ? 'Редактирование значения' : 'Добавление значения'}</h3>

                {isCalculated && (
                    <div className="modal-error">
                        Этот показатель является расчётным. Его значения вычисляются автоматически и не редактируются вручную.
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {!isEdit && (
                        <div className="modal-row">
                            <div className="modal-field">
                                <label>Год</label>
                                <input
                                    type="number"
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    min="2024"
                                    required
                                />
                            </div>
                            <div className="modal-field">
                                <label>Месяц</label>
                                <select value={month} onChange={(e) => setMonth(e.target.value)}>
                                    {MONTHS.map(m => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {isEdit && (
                        <p className="modal-period">Период: {value.month}/{value.year}</p>
                    )}

                    <div className="modal-field">
                        <label>План</label>
                        <input
                            type="number"
                            step="any"
                            value={plan}
                            onChange={(e) => setPlan(e.target.value)}
                            disabled={isCalculated}
                            required
                        />
                    </div>

                    <div className="modal-field">
                        <label>Факт</label>
                        <input
                            type="number"
                            step="any"
                            value={fact}
                            onChange={(e) => setFact(e.target.value)}
                            disabled={isCalculated}
                            required
                        />
                    </div>

                    {error && <div className="modal-error">{error}</div>}

                    <div className="modal-actions">
                        <button type="button" className="btn-cancel" onClick={onClose} disabled={submitting}>
                            Отмена
                        </button>
                        <button type="submit" className="btn-save" disabled={submitting || isCalculated}>
                            {submitting ? 'Сохранение...' : 'Сохранить'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
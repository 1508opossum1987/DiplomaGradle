import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllBlocks } from '../api/blocksApi'
import { useColorSettings } from '../context/ColorSettingsContext'
import '../styles/settings.css'

export default function SettingsPage() {
    const navigate = useNavigate()
    const { getColorsForBlock, setBlockColors, resetBlockColors, resetAll } = useColorSettings()

    const [blocks, setBlocks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                const data = await getAllBlocks()
                setBlocks(data)
                setError(null)
            } catch (err) {
                setError('Не удалось загрузить блоки.')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    if (loading) return <div className="settings-page">Загрузка...</div>
    if (error) return <div className="settings-page">{error}</div>

    return (
        <div className="settings-page">
            <div className="page-nav">
                <button className="page-nav__back" onClick={() => navigate(-1)}>← Назад</button>
                <button className="page-nav__home" onClick={() => navigate('/')}>На главную</button>
            </div>

            <h1>Настройки цветов</h1>
            <p className="settings-hint">
                Изменения применяются сразу. После перезагрузки страницы вернутся значения по умолчанию.
            </p>

            <button className="btn-admin" onClick={resetAll} style={{ marginBottom: 20 }}>
                Сбросить всё
            </button>

            <table className="settings-table">
                <thead>
                <tr>
                    <th>Блок</th>
                    <th>Цвет плана</th>
                    <th>Цвет факта</th>
                    <th></th>
                </tr>
                </thead>
                <tbody>
                {blocks.map((block) => {
                    const colors = getColorsForBlock(block.title)
                    return (
                        <tr key={block.id}>
                            <td>{block.title}</td>
                            <td>
                                <input
                                    type="color"
                                    value={colors.planColor}
                                    onChange={(e) => setBlockColors(block.title, e.target.value, colors.factColor)}
                                />
                            </td>
                            <td>
                                <input
                                    type="color"
                                    value={colors.factColor}
                                    onChange={(e) => setBlockColors(block.title, colors.planColor, e.target.value)}
                                />
                            </td>
                            <td>
                                <button className="btn-delete-small" onClick={() => resetBlockColors(block.title)}>
                                    Сбросить
                                </button>
                            </td>
                        </tr>
                    )
                })}
                </tbody>
            </table>
        </div>
    )
}
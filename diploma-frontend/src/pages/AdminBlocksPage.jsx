import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllBlocks, createBlock, deleteBlock } from '../api/blocksApi'
import '../styles/admin.css'

export default function AdminBlocksPage() {
  const navigate = useNavigate()
  const [blocks, setBlocks] = useState([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadBlocks = async () => {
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

  useEffect(() => {
    loadBlocks()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    try {
      await createBlock(title)
      setTitle('')
      setError(null)
      loadBlocks()
    } catch (err) {
      if (err.response?.status === 409) setError('Блок с таким названием уже существует.')
      else setError('Ошибка создания блока.')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить блок?')) return
    try {
      await deleteBlock(id)
      setError(null)
      loadBlocks()
    } catch (err) {
      if (err.response?.status === 409) setError('Нельзя удалить блок: в нём есть показатели.')
      else setError('Ошибка удаления блока.')
    }
  }

  return (
      <div className="admin-page">
        <div className="page-nav">
          <button className="page-nav__back" onClick={() => navigate('/admin')}>← Назад в админку</button>
          <button className="page-nav__home" onClick={() => navigate('/')}>На главную</button>
        </div>

        <h1>Управление блоками</h1>

        <form className="admin-form" onSubmit={handleCreate}>
          <input
              type="text"
              placeholder="Название блока"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
          />
          <button type="submit" className="btn-admin">Создать</button>
        </form>

        {error && <div className="admin-error">{error}</div>}

        {loading ? (
            <p>Загрузка...</p>
        ) : (
            <table className="admin-table">
              <thead>
              <tr>
                <th>ID</th>
                <th>Название</th>
                <th>Действия</th>
              </tr>
              </thead>
              <tbody>
              {blocks.map((block) => (
                  <tr key={block.id}>
                    <td>{block.id}</td>
                    <td>{block.title}</td>
                    <td className="admin-table__actions">
                      <button
                          className="btn-admin"
                          onClick={() => navigate(`/admin/block/${block.id}`)}
                      >
                        Перейти к блоку
                      </button>
                      <button
                          className="btn-delete"
                          onClick={() => handleDelete(block.id)}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
        )}
      </div>
  )
}
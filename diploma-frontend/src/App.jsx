import { useAuth } from './context/AuthContext.jsx'

function App() {
    const { user, loading } = useAuth()

    if (loading) return <p>Загрузка...</p>

    return (
        <div style={{ padding: 20 }}>
            <h1>AuthContext тест</h1>
            {user ? (
                <pre>{JSON.stringify(user, null, 2)}</pre>
            ) : (
                <p>Не залогинен (401)</p>
            )}
        </div>
    )
}

export default App
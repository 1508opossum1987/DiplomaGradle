import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import MetricPage from './pages/MetricPage'
import BlockPage from './pages/BlockPage'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <Dashboard />
                        </Layout>
                    </ProtectedRoute>
                }
            />
            <Route
                path="/metric/:id"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <MetricPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />
            <Route
                path="/block/:id"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <BlockPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App
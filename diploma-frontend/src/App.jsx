import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import MetricPage from './pages/MetricPage'
import BlockPage from './pages/BlockPage'
import AdminPage from './pages/AdminPage'
import AdminBlocksPage from './pages/AdminBlocksPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminBlockPage from './pages/AdminBlockPage'
import AdminMetricPage from './pages/AdminMetricPage'
import SettingsPage from './pages/SettingsPage'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/metric/:id" element={<ProtectedRoute><Layout><MetricPage /></Layout></ProtectedRoute>} />
            <Route path="/block/:id" element={<ProtectedRoute><Layout><BlockPage /></Layout></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Layout><SettingsPage /></Layout></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><Layout><AdminPage /></Layout></ProtectedRoute>} />
            <Route path="/admin/blocks" element={<ProtectedRoute><Layout><AdminBlocksPage /></Layout></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute><Layout><AdminUsersPage /></Layout></ProtectedRoute>} />
            <Route path="/admin/block/:id" element={<ProtectedRoute><Layout><AdminBlockPage /></Layout></ProtectedRoute>} />
            <Route path="/admin/metric/:id" element={<ProtectedRoute><Layout><AdminMetricPage /></Layout></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminDashboard from './pages/AdminDashboard'

// Dev 1 owns this file. Other developers add their routes here.
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Dev 5: wrap in Dev 1's ProtectedRoute when it is merged */}
        <Route path="/admin" element={<AdminDashboard />} />
        {/* Temporary, until Dev 2's catalog page is merged */}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

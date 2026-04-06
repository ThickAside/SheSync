import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import CycleForm from './components/CycleForm'
import Insights from './components/Insights'
import Planner from './components/Planner'
import Wellness from './components/Wellness'
import { getOrCreateUserId } from './utils/privacy'

export default function App() {
  // Initialize anonymous user ID on first load — silent, no-op if already exists
  useEffect(() => {
    getOrCreateUserId()
  }, [])

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar />
        <main className="pb-16">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/input" element={<CycleForm />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/wellness" element={<Wellness />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

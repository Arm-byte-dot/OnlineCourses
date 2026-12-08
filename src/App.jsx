import './App.css'
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Signup from './pages/Signup'
import Login from './pages/Login'
import Landing from './pages/Landing'
import About from './pages/About'
import Home from './pages/Home'
import Course from './pages/Course'
import MainLayout from './components/MainLayout'
function App() {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/session', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Session unavailable')))
      .then((result) => setUser((current) => current === undefined ? result.user : current))
      .catch(() => {
        if (!controller.signal.aborted) setUser((current) => current === undefined ? null : current)
      })
    return () => controller.abort()
  }, [])

  const handleLogout = async () => {
    const response = await fetch('/api/logout', { method: 'POST' })
    if (!response.ok) throw new Error('Could not log out. Please try again.')
    setUser(null)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
        </Route>
        <Route path="/signup" element={<Signup />} /> 
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path='/home' element={<Home user={user} onLogout={handleLogout} />} />
        <Route path="/courses" element={<Course />} />
        <Route path="*" element={<h1>Eror 404 page not found</h1>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

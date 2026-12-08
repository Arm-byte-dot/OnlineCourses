import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthHeader from '../components/AuthHeader'
import SocialAuthButtons from '../components/SocialAuthButtons'

const Login = ({ onLogin }) => {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    setMessage('')
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const result = await response.json().catch(() => null)
      if (!result) throw new Error('Login is unavailable right now. Please try again.')
      if (!response.ok) throw new Error(result.message)
      if (!result.user) throw new Error('Login is unavailable right now. Please try again.')

      form.reset()
      onLogin(result.user)
      navigate('/home', { replace: true })
    } catch (error) {
      setMessage(error instanceof TypeError ? 'Could not connect. Please try again.' : error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="page login-page">
      <AuthHeader />

      <main className="login-main">
        <h1 className="login-title">Log in</h1>
        <form className="login-card" onSubmit={handleSubmit} onChange={() => setMessage('')} aria-busy={isSubmitting}>
          <label className="login-label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email..."
            required
          />
          <label className="login-label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Password..."
            maxLength={128}
            required
          />
          <button className="login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
          {message && <p className="login-message" role="status">{message}</p>}
        </form>

        <div className="login-footer-links">
          <span>Don't have an account yet?</span>
          <Link className="login-signup" to="/signup">Sign up</Link>
        </div>

        <SocialAuthButtons />
      </main>
    </div>
  )
}

export default Login

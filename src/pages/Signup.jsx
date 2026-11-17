import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthHeader from '../components/AuthHeader'
import SocialAuthButtons from '../components/SocialAuthButtons'

const Signup = () => {
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    if (values.password !== values.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setMessage('')
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const result = await response.json().catch(() => null)
      if (!result) throw new Error('Sign-up is unavailable right now. Please try again.')
      if (!response.ok) throw new Error(result.message)

      form.reset()
      setMessage(result.message)
    } catch (error) {
      setMessage(error instanceof TypeError ? 'Could not connect. Please try again.' : error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="page signup-page">
      <AuthHeader />

      <main className="signup-main">
        <h1 className="signup-title">Sign up</h1>
        <form className="signup-card" onSubmit={handleSubmit} onChange={() => setMessage('')} aria-busy={isSubmitting}>
          <input name="firstName" type="text" aria-label="First name" autoComplete="given-name" placeholder="First name..." required />
          <input name="surname" type="text" aria-label="Surname" autoComplete="family-name" placeholder="Surname..." required />
          <input name="email" type="email" aria-label="Email" autoComplete="email" placeholder="Email..." required />
          <input name="password" type="password" aria-label="Password" autoComplete="new-password" placeholder="Password (at least 8 characters)..." minLength={8} maxLength={128} required />
          <input name="confirmPassword" type="password" aria-label="Confirm password" autoComplete="new-password" placeholder="Confirm password..." minLength={8} maxLength={128} required />

          <button type="submit" className="about-button" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Join now'}
          </button>
          {message && <p className="login-message" role="status">{message}</p>}
        </form>
        <div className="signup-footer-links">
          <span>Already have an account?</span>
          <Link to="/login" className="signup-login">Log in</Link>
        </div>
        <SocialAuthButtons mode="signup" />
      </main>
    </div>
  )
}

export default Signup

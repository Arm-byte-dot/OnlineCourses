import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const ProfileIcon = () => (
  <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
    <circle cx="20" cy="20" r="17.5" fill="none" stroke="currentColor" strokeWidth="3.8" />
    <circle cx="20" cy="14" r="5.8" />
    <path d="M5.5 30c1.8-4.7 5.2-6.5 9.5-6.5h10c4.3 0 7.7 1.8 9.5 6.5A17.5 17.5 0 0 1 5.5 30Z" />
  </svg>
)

const MenuIcon = ({ name }) => {
  const paths = {
    dashboard: <path d="M3 3h7v5H3zM15 3h7v10h-7zM3 13h7v9H3zM15 18h7v4h-7z" />,
    book: <path d="M12 5C9 2.5 5 2.5 2 5v16c3-1 7-1 10 0 3-1 7-1 10 0V5c-3-2.5-7-2.5-10 0Zm0 0v16" />,
    progress: <><rect x="2" y="16" width="4" height="7" rx=".5" /><rect x="10" y="10" width="4" height="13" rx=".5" /><rect x="18" y="2" width="4" height="21" rx=".5" /></>,
    certificate: <><path d="m9 15-.5 8 3.5-2 3.5 2-.5-8M12 2l2 1 2 .2 1 2 1.5 1.5-.5 2 .5 2-1.5 1.5-1 2-2 .2-2 1-2-1-2-.2-1-2L5.5 11l.5-2-.5-2L7 5.5l1-2 2-.2Z" /><path d="m9 8 2 2 4-4" /></>,
    bookmark: <><path d="M7 2h12a2 2 0 0 1 2 2v17" /><path d="M5 5h11a2 2 0 0 1 2 2v16l-7.5-5L3 23V7a2 2 0 0 1 2-2Z" /></>,
    settings: <><path d="m10 2 4 0 .7 3 2 .9 2.7-1.1 2 3.4-2.2 2.1v2.4l2.2 2.1-2 3.4-2.7-1.1-2 .9L14 22h-4l-.7-3-2-.9-2.7 1.1-2-3.4 2.2-2.1v-2.4L2.6 9.2l2-3.4 2.7 1.1 2-.9Z" /><circle cx="12" cy="12" r="4" /></>,
    help: <><circle cx="12" cy="12" r="10" /><path d="M8.5 8a3.5 3.5 0 0 1 7 0c0 3-3.5 2.5-3.5 5M12 17v.5" /></>,
    logout: <><path d="M10 2H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6M8 12h14m-5-5 5 5-5 5" /></>,
  }
  return <svg className="home-account__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

const menuItems = [
  { icon: 'dashboard', title: 'My dashboard', description: 'learning overview', to: '/home' },
  { icon: 'book', title: 'My courses', description: 'Enrolled courses' },
  { icon: 'progress', title: 'Learning Progress', description: 'Track achievements' },
  { icon: 'certificate', title: 'Certificates', description: 'Completed courses' },
  { icon: 'bookmark', title: 'Saved Courses', description: 'bookmarks' },
]

const HomeAccount = ({ user, onLogout }) => {
  const accountRef = useRef(null)
  const [message, setMessage] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const closeMenu = () => {
    accountRef.current.open = false
    accountRef.current.querySelector('summary').focus()
  }

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (accountRef.current.open && !accountRef.current.contains(event.target)) {
        accountRef.current.open = false
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && accountRef.current.open) closeMenu()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setMessage('')
    try {
      await onLogout()
    } catch {
      setMessage('Could not log out. Please try again.')
      setIsLoggingOut(false)
    }
  }

  return (
    <details className="home-account" ref={accountRef}>
      <summary aria-label="Your account">
        <ProfileIcon />
      </summary>
      <div className="home-account__menu" aria-label="Account panel">
        <div className="home-account__identity">
          <button className="home-account__avatar" type="button" onClick={closeMenu} aria-label="Close account panel">
            <ProfileIcon />
          </button>
          <div className="home-account__identity-text">
            <p className="home-account__name">{[user.firstName, user.surname].filter(Boolean).join(' ')}</p>
            <p className="home-account__email">{user.email}</p>
          </div>
        </div>

        <ul className="home-account__primary">
          {menuItems.map(({ icon, title, description, to }) => (
            <li key={icon}>
              {to ? (
                <Link className="home-account__item" to={to} onClick={closeMenu}>
                  <MenuIcon name={icon} />
                  <span><strong>{title}</strong><small>{description}</small></span>
                </Link>
              ) : (
                <button className="home-account__item" type="button" disabled>
                  <MenuIcon name={icon} />
                  <span><strong>{title}</strong><small>{description}</small></span>
                </button>
              )}
            </li>
          ))}
        </ul>

        <ul className="home-account__secondary">
          <li><button className="home-account__item" type="button" disabled><MenuIcon name="settings" /><strong>Account settings</strong></button></li>
          <li><button className="home-account__item" type="button" disabled><MenuIcon name="help" /><strong>Help &amp; support</strong></button></li>
        </ul>

        <div className="home-account__footer">
          <button className="home-account__item home-account__logout" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            <MenuIcon name="logout" />
            <strong>{isLoggingOut ? 'Logging out…' : 'Log Out'}</strong>
          </button>
          {message && <p className="home-account__error" role="alert">{message}</p>}
        </div>
      </div>
    </details>
  )
}

export default HomeAccount

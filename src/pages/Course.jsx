import { Link, useSearchParams } from 'react-router-dom'
import HomeHeader from '../components/HomeHeader'
import './Course.css'

const BookmarkIcon = () => (
  <svg className="results-bookmark" viewBox="0 0 28 36" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 3h14a3 3 0 0 1 3 3v25" />
    <path d="M6 7h12a3 3 0 0 1 3 3v24l-9-6-9 6V10a3 3 0 0 1 3-3Z" />
  </svg>
)

const Course = () => {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q')?.trim()
  const courseName = query || 'JavaScript'

  return (
  <div className="results-page">
    <HomeHeader>
      <nav className="results-nav" aria-label="Main navigation">
        <Link className="results-nav__home" to="/home" aria-label="Home">
          <svg viewBox="0 0 32 36" fill="currentColor" aria-hidden="true">
            <path d="M1 12 16 1l15 11v23H20V22h-8v13H1Z" />
          </svg>
        </Link>
        <span className="results-nav__profile" role="img" aria-label="Profile">
          <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
            <circle cx="20" cy="20" r="17.5" fill="none" stroke="currentColor" strokeWidth="3.8" />
            <circle cx="20" cy="14" r="5.8" />
            <path d="M5.5 30c1.8-4.7 5.2-6.5 9.5-6.5h10c4.3 0 7.7 1.8 9.5 6.5A17.5 17.5 0 0 1 5.5 30Z" />
          </svg>
        </span>
      </nav>
    </HomeHeader>

    <main className="results-main">
      <h1 className="results-query">
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true">
          <circle cx="13" cy="13" r="10.5" />
          <path d="m21 21 13 13" />
        </svg>
        <span>{query || 'JS'}</span>
      </h1>

      <section className="results-courses" aria-labelledby="results-courses-heading">
        <h2 id="results-courses-heading">Courses</h2>
        <ul className="results-list">
          {Array.from({ length: 7 }, (_, index) => (
            <li className="results-list__item" key={index}>
              <span>{courseName} for Beginners</span>
              <BookmarkIcon />
            </li>
          ))}
        </ul>
      </section>

      <section className="results-links" aria-labelledby="results-links-heading">
        <h2 id="results-links-heading">Links</h2>
        <ul className="results-links__list">
          <li><span>https://w3school/{courseName}</span></li>
          <li><span>https://roadmap/{courseName}</span></li>
        </ul>
      </section>
    </main>
  </div>
  )
}

export default Course

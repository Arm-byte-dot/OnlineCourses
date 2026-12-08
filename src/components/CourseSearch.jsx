import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const CourseSearch = () => {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (event) => {
    event.preventDefault()
    const searchQuery = query.trim()
    if (!searchQuery) return

    navigate(`/courses?${new URLSearchParams({ q: searchQuery })}`)
  }

  return (
    <div className="course-search-area">
      <form className="course-search" role="search" onSubmit={handleSubmit}>
        <label className="course-search__label" htmlFor="course-search">
          Search for courses
        </label>
        <input
          className="course-search__input"
          id="course-search"
          name="q"
          type="search"
          placeholder="Search for courses..."
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          required
        />
        <button className="course-search__button" type="submit" aria-label="Search courses">
          <svg
            className="course-search__icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 6 6" />
          </svg>
        </button>
      </form>

    </div>
  )
}

export default CourseSearch

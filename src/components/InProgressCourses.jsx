import { learningCourses } from '../data/learningCourses'

const InProgressCourses = ({ courses = [] }) => {
  const activeCourses = courses.filter((course) => (
    course && learningCourses[course.courseId]
    && Number.isFinite(course.progress) && course.progress > 0 && course.progress < 100
  ))

  if (!activeCourses.length) return null

  return (
    <section className="home-progress" aria-label="Courses in progress">
      {activeCourses.map(({ courseId, progress }) => {
        const course = learningCourses[courseId]
        return (
          <article className="home-progress-card" key={courseId}>
            <img className="home-progress-card__image" src={course.image} alt="" />
            <div className="home-progress-card__body">
              <h2>{course.title}</h2>
              <div className="home-progress-card__completion">
                <span>{Math.round(progress)}%</span>
                <progress value={progress} max="100" aria-label={`${course.title} progress`} />
              </div>
              {course.instructor && <p>Instructed by {course.instructor}</p>}
            </div>
          </article>
        )
      })}
    </section>
  )
}

export default InProgressCourses

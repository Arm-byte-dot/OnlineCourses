import CourseSearch from './CourseSearch'
import InProgressCourses from './InProgressCourses'

const HomeHero = ({ courses }) => {
  return (
    <main className="home-hero">
      <h1 className="home-hero__title">What do you want to learn today?</h1>
      <CourseSearch />
      <InProgressCourses courses={courses} />
    </main>
  )
}

export default HomeHero

import HomeHeader from '../components/HomeHeader'
import HomeHero from '../components/HomeHero'
import HomeAccount from '../components/HomeAccount'
import './Home.css'

const Home = ({ user, onLogout }) => {
  return (
    <div className={`home-page${user ? ' home-page--signed-in' : ''}`}>
      <HomeHeader>
        {user ? <HomeAccount user={user} onLogout={onLogout} /> : undefined}
      </HomeHeader>
      <HomeHero courses={user?.inProgressCourses} />
    </div>
  )
}

export default Home

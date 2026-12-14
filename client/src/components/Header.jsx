import { Link } from 'react-router-dom'
import { House } from 'lucide-react'
import './Header.css'

// "Room Cleaning Estimator" is a placeholder name until the real one is chosen.
function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-header__brand" to="/">
          <House size={22} aria-hidden="true" />
          <span>Room Cleaning Estimator</span>
        </Link>
        <nav aria-label="Main">
          <a href="/#how-it-works">How it works</a>
          <a href="/#rooms">Rooms</a>
        </nav>
      </div>
    </header>
  )
}

export default Header
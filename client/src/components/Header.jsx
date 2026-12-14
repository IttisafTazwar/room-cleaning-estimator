
import { House } from 'lucide-react'
import './Header.css'

// "Room Cleaning Estimator" is a placeholder name until the real one is chosen.
function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="site-header__brand" href="/">
          <House size={22} aria-hidden="true" />
          <span>Room Cleaning Estimator</span>
        </a>
        <nav aria-label="Main">
          <a href="#how-it-works">How it works</a>
          <a href="#rooms">Rooms</a>
        </nav>
      </div>
    </header>
  )
}

export default Header
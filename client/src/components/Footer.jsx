import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p>Scores and prices shown are demo estimates, not quotes.</p>
        <Link to="/privacy">Privacy Policy</Link>
      </div>
    </footer>
  )
}

export default Footer
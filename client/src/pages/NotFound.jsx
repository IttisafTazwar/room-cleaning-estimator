import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <main className="container">
      <h1>We can’t find that room</h1>
      <p className="lead">The page you’re looking for doesn’t exist.</p>
      <div className="button-row">
        <Link className="btn btn-primary" to="/">
          Back to the front door
        </Link>
      </div>
    </main>
  )
}

export default NotFound
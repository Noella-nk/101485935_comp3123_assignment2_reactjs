import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="auth-page">
      <div className="card empty-state">
        <h1>Page not found</h1>
        <p>The address you requested does not exist.</p>
        <Link className="button primary" to="/employees">Go to employees</Link>
      </div>
    </div>
  )
}

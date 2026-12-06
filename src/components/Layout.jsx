import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <NavLink className="brand" to="/employees">Employee Manager</NavLink>
        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/employees">Employees</NavLink>
          <NavLink to="/employees/add">Add Employee</NavLink>
        </nav>
        <div className="nav-user">
          {user?.username && <span>{user.username}</span>}
          <button className="button secondary" type="button" onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

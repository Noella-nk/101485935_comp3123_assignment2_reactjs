import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteEmployee, getEmployees, searchEmployees } from '../api/employees'
import { getApiError } from '../api/client'

const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')

export function imageUrl(path) {
  if (!path) return null
  return path.startsWith('http') ? path : `${baseUrl}${path}`
}

export default function EmployeeListPage() {
  const [employees, setEmployees] = useState([])
  const [department, setDepartment] = useState('')
  const [position, setPosition] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState('')

  const loadEmployees = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getEmployees()
      setEmployees(response.data)
    } catch (requestError) {
      setError(getApiError(requestError, 'Unable to load employees'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmployees()
  }, [])

  const searchingEnabled = useMemo(
    () => Boolean(department.trim() || position.trim()),
    [department, position],
  )

  useEffect(() => {
    if (!searchingEnabled) return undefined
    setSearching(true)
    const timeout = window.setTimeout(async () => {
      setError('')
      try {
        const response = await searchEmployees(department.trim(), position.trim())
        setEmployees(response.data)
      } catch (requestError) {
        setError(getApiError(requestError, 'Search failed'))
      } finally {
        setSearching(false)
      }
    }, 350)
    return () => window.clearTimeout(timeout)
  }, [department, position, searchingEnabled])

  const clearSearch = async () => {
    setDepartment('')
    setPosition('')
    setSearching(false)
    await loadEmployees()
  }

  const handleDelete = async (employee) => {
    if (!window.confirm(`Delete ${employee.first_name} ${employee.last_name}?`)) return
    try {
      await deleteEmployee(employee._id)
      setEmployees((current) => current.filter((item) => item._id !== employee._id))
      setMessage('Employee deleted successfully')
    } catch (requestError) {
      setError(getApiError(requestError, 'Unable to delete employee'))
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Team directory</p>
          <h1>Employees</h1>
        </div>
        <Link className="button primary" to="/employees/add">Add employee</Link>
      </div>

      <div className="card search-panel" aria-label="Search employees">
        <label htmlFor="department">Department</label>
        <input id="department" value={department} onChange={(event) => setDepartment(event.target.value)} placeholder="Engineering" />
        <label htmlFor="position">Position</label>
        <input id="position" value={position} onChange={(event) => setPosition(event.target.value)} placeholder="Developer" />
        <button className="button secondary" type="button" onClick={clearSearch} disabled={loading || searching}>
          Clear
        </button>
      </div>

      {message && <div className="alert success" role="status">{message}</div>}
      {error && <div className="alert error" role="alert">{error}</div>}

      {loading || searching ? (
        <div className="card state-card" role="status">Loading employees...</div>
      ) : employees.length === 0 ? (
        <div className="card state-card">
          <h2>No employees found</h2>
          <p>{searchingEnabled ? 'Try clearing or changing the search.' : 'Add your first employee to get started.'}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Position</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee._id}>
                  <td>
                    <div className="employee-name">
                      {imageUrl(employee.profile_picture) ? (
                        <img src={imageUrl(employee.profile_picture)} alt="" />
                      ) : (
                        <span className="avatar-placeholder" aria-hidden="true">
                          {employee.first_name?.[0]}{employee.last_name?.[0]}
                        </span>
                      )}
                      <Link to={`/employees/${employee._id}`}>
                        {employee.first_name} {employee.last_name}
                      </Link>
                    </div>
                  </td>
                  <td>{employee.position}</td>
                  <td>{employee.department}</td>
                  <td>
                    <div className="row-actions">
                      <Link className="button small secondary" to={`/employees/${employee._id}`}>View</Link>
                      <Link className="button small secondary" to={`/employees/${employee._id}/edit`}>Edit</Link>
                      <button className="button small danger" type="button" onClick={() => handleDelete(employee)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

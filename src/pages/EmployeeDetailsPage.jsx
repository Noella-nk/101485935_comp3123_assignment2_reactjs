import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getEmployee } from '../api/employees'
import { getApiError } from '../api/client'
import { imageUrl } from './EmployeeListPage'

export default function EmployeeDetailsPage() {
  const { id } = useParams()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getEmployee(id)
      .then((response) => active && setEmployee(response.data))
      .catch((requestError) => active && setError(getApiError(requestError, 'Unable to load employee')))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id])

  if (loading) return <div className="card state-card">Loading employee...</div>
  if (error) return <div className="alert error" role="alert">{error}</div>
  if (!employee) return <div className="card state-card">Employee not found</div>

  const picture = imageUrl(employee.profile_picture)

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Employee profile</p>
          <h1>{employee.first_name} {employee.last_name}</h1>
        </div>
        <Link className="button primary" to={`/employees/${employee._id}/edit`}>Edit employee</Link>
      </div>

      <div className="card details-card">
        {picture ? (
          <img className="detail-picture" src={picture} alt={`${employee.first_name} ${employee.last_name}`} />
        ) : (
          <div className="detail-placeholder" aria-label="No profile picture">
            {employee.first_name?.[0]}{employee.last_name?.[0]}
          </div>
        )}
        <dl className="details-grid">
          <div><dt>Email</dt><dd>{employee.email}</dd></div>
          <div><dt>Position</dt><dd>{employee.position}</dd></div>
          <div><dt>Department</dt><dd>{employee.department}</dd></div>
          <div><dt>Salary</dt><dd>{new Intl.NumberFormat(undefined, { style: 'currency', currency: 'CAD' }).format(employee.salary)}</dd></div>
          <div><dt>Date of joining</dt><dd>{new Date(employee.date_of_joining).toLocaleDateString()}</dd></div>
        </dl>
      </div>
    </section>
  )
}

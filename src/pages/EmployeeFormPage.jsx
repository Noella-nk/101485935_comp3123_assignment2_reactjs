import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createEmployee, getEmployee, updateEmployee } from '../api/employees'
import { getApiError } from '../api/client'
import { imageUrl } from './EmployeeListPage'

const emptyForm = {
  first_name: '',
  last_name: '',
  email: '',
  position: '',
  salary: '',
  date_of_joining: '',
  department: '',
}

export default function EmployeeFormPage() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [picture, setPicture] = useState(null)
  const [preview, setPreview] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isEditing) return
    getEmployee(id)
      .then((response) => {
        const employee = response.data
        setForm({
          first_name: employee.first_name || '',
          last_name: employee.last_name || '',
          email: employee.email || '',
          position: employee.position || '',
          salary: employee.salary?.toString() || '',
          date_of_joining: employee.date_of_joining?.slice(0, 10) || '',
          department: employee.department || '',
        })
        setPreview(imageUrl(employee.profile_picture) || '')
      })
      .catch((error) => setMessage(getApiError(error, 'Unable to load employee')))
      .finally(() => setLoading(false))
  }, [id, isEditing])

  useEffect(() => () => {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview)
  }, [preview])

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const choosePicture = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors((current) => ({ ...current, profile_picture: 'Choose a JPEG, PNG, or WebP image' }))
      event.target.value = ''
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((current) => ({ ...current, profile_picture: 'Image must be no larger than 2 MB' }))
      event.target.value = ''
      return
    }
    setErrors((current) => ({ ...current, profile_picture: '' }))
    setPicture(file)
    setPreview(URL.createObjectURL(file))
  }

  const validate = () => {
    const nextErrors = {}
    for (const field of ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department']) {
      if (!String(form[field]).trim()) nextErrors[field] = 'This field is required'
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'A valid email is required'
    if (form.salary && Number(form.salary) < 0) nextErrors.salary = 'Salary cannot be negative'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setMessage('')
    const payload = new FormData()
    Object.entries(form).forEach(([key, value]) => payload.append(key, value))
    if (picture) payload.append('profile_picture', picture)

    try {
      if (isEditing) {
        await updateEmployee(id, payload)
      } else {
        await createEmployee(payload)
      }
      navigate('/employees', { replace: true })
    } catch (error) {
      setMessage(getApiError(error, 'Unable to save employee'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="card state-card">Loading employee...</div>

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">{isEditing ? 'Update profile' : 'New team member'}</p>
          <h1>{isEditing ? 'Edit employee' : 'Add employee'}</h1>
        </div>
      </div>
      <form className="card employee-form" onSubmit={submit} noValidate>
        {message && <div className="alert error" role="alert">{message}</div>}
        <div className="picture-picker">
          {preview ? <img src={preview} alt="Selected profile preview" /> : <div className="detail-placeholder">Photo</div>}
          <div>
            <label htmlFor="profile_picture">Profile picture</label>
            <input id="profile_picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePicture} />
            {errors.profile_picture && <span className="field-error">{errors.profile_picture}</span>}
          </div>
        </div>
        <div className="form-grid">
          {[
            ['first_name', 'First name', 'text'],
            ['last_name', 'Last name', 'text'],
            ['email', 'Email', 'email'],
            ['position', 'Position', 'text'],
            ['salary', 'Salary', 'number'],
            ['date_of_joining', 'Date of joining', 'date'],
            ['department', 'Department', 'text'],
          ].map(([name, label, type]) => (
            <div className="form-field" key={name}>
              <label htmlFor={name}>{label}</label>
              <input id={name} name={name} type={type} value={form[name]} onChange={update} />
              {errors[name] && <span className="field-error">{errors[name]}</span>}
            </div>
          ))}
        </div>
        <div className="form-actions">
          <button className="button secondary" type="button" onClick={() => navigate('/employees')}>Cancel</button>
          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save changes' : 'Add employee'}
          </button>
        </div>
      </form>
    </section>
  )
}

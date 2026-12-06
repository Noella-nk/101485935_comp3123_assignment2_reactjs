import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { getApiError } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginSession } = useAuth()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(location.state?.message || '')
  const [messageType, setMessageType] = useState(location.state?.message ? 'success' : 'error')
  const [loading, setLoading] = useState(false)

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.identifier.trim()) nextErrors.identifier = 'Username or email is required'
    if (!form.password) nextErrors.password = 'Password is required'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setMessage('')
    setMessageType('error')
    const isEmail = form.identifier.includes('@')
    const payload = isEmail
      ? { email: form.identifier.trim(), password: form.password }
      : { username: form.identifier.trim(), password: form.password }

    try {
      const response = await login(payload)
      loginSession(response.data.token, response.data.user)
      navigate('/employees', { replace: true })
    } catch (error) {
      setMessage(getApiError(error, 'Login failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Sign in</h1>
        {message && <div className={`alert ${messageType}`} role={messageType === 'error' ? 'alert' : 'status'}>{message}</div>}
        <label htmlFor="identifier">Username or email</label>
        <input id="identifier" name="identifier" value={form.identifier} onChange={update} autoComplete="username" />
        {errors.identifier && <span className="field-error">{errors.identifier}</span>}
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={update} autoComplete="current-password" />
        {errors.password && <span className="field-error">{errors.password}</span>}
        <button className="button primary" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="auth-link">New user? <Link to="/signup">Create an account</Link></p>
      </form>
    </div>
  )
}

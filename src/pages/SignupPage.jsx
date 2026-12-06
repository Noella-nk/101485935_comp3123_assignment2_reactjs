import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '../api/auth'
import { getApiError } from '../api/client'

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.username.trim()) nextErrors.username = 'Username is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'A valid email is required'
    if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setMessage('')
    try {
      await signup({ ...form, username: form.username.trim(), email: form.email.trim() })
      navigate('/login', { replace: true, state: { message: 'Account created successfully. Please sign in.' } })
    } catch (error) {
      setMessage(getApiError(error, 'Signup failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Create account</h1>
        {message && <div className="alert error" role="alert">{message}</div>}
        <label htmlFor="username">Username</label>
        <input id="username" name="username" value={form.username} onChange={update} autoComplete="username" />
        {errors.username && <span className="field-error">{errors.username}</span>}
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email" />
        {errors.email && <span className="field-error">{errors.email}</span>}
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={update} autoComplete="new-password" />
        {errors.password && <span className="field-error">{errors.password}</span>}
        <button className="button primary" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
        <p className="auth-link">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  )
}

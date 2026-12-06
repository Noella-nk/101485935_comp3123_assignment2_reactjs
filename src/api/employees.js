import api from './client'

export const getEmployees = () => api.get('/api/v1/emp/employees')
export const searchEmployees = (department, position) =>
  api.get('/api/v1/emp/employees/search', {
    params: { department: department || undefined, position: position || undefined },
  })
export const getEmployee = (id) => api.get(`/api/v1/emp/employees/${id}`)
export const createEmployee = (formData) => api.post('/api/v1/emp/employees', formData)
export const updateEmployee = (id, formData) => api.put(`/api/v1/emp/employees/${id}`, formData)
export const deleteEmployee = (id) =>
  api.delete('/api/v1/emp/employees', { params: { eid: id } })

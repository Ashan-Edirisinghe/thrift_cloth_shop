// Owner: Dev 5 - every HTTP call used by the admin pages
import axiosClient from './axiosClient'

const body = (response) => response.data

// Photos need multipart/form-data; nested values travel as JSON text.
const toFormData = ({ measurements, keepPhotos, newPhotos, ...fields }) => {
  const form = new FormData()
  Object.entries(fields).forEach(([key, value]) => form.append(key, value))
  form.append('measurements', JSON.stringify(measurements))
  if (keepPhotos) form.append('keepPhotos', JSON.stringify(keepPhotos))
  newPhotos.forEach((file) => form.append('photos', file))
  return form
}

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } }

export const getStats = () => axiosClient.get('/admin/stats').then(body)
export const getProducts = (params) => axiosClient.get('/admin/products', { params }).then(body)
export const createProduct = (listing) =>
  axiosClient.post('/admin/products', toFormData(listing), multipart).then(body)
export const updateProduct = (id, listing) =>
  axiosClient.put(`/admin/products/${id}`, toFormData(listing), multipart).then(body)
export const updateStatus = (id, status) =>
  axiosClient.patch(`/admin/products/${id}/status`, { status }).then(body)
export const deleteProduct = (id) => axiosClient.delete(`/admin/products/${id}`).then(body)
export const getOrders = (params) => axiosClient.get('/admin/orders', { params }).then(body)
export const updateTracking = (id, changes) =>
  axiosClient.patch(`/admin/orders/${id}/tracking`, changes).then(body)

// Turns any failed request into { status, message, fields } for the screen.
export const readError = (err) => {
  const error = err.response?.data?.error
  const fields = {}
  error?.details?.forEach((d) => {
    fields[d.field.replace(/^body\./, '')] ??= d.message
  })
  return {
    status: err.response?.status,
    message: error?.message || 'Cannot reach the server. Is the API running?',
    fields,
  }
}

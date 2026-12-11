import axiosInstance from './axiosInstance'

export const getAllMetrics = async () => {
  const response = await axiosInstance.get('/metric')
  return response.data
}

export const getMetricById = async (id) => {
  const response = await axiosInstance.get(`/metric/id/${id}`)
  return response.data
}

export const createMetric = async (data) => {
  const response = await axiosInstance.post('/metric', data)
  return response.data
}

export const deleteMetric = async (id) => {
  const response = await axiosInstance.delete(`/metric/${id}`)
  return response.data
}

export const updateMetricName = async (id, newName) => {
  const response = await axiosInstance.patch(
      `/metric/name/by-id/${id}?newName=${encodeURIComponent(newName)}`
  )
  return response.data
}

export const updateMetricUnit = async (id, newUnit) => {
  const response = await axiosInstance.patch(
      `/metric/unit/by-id/${id}?newUnit=${encodeURIComponent(newUnit)}`
  )
  return response.data
}

export const generateManualMetricsForMonth = async (year, month) => {
  const response = await axiosInstance.post(
      `/metric-test-data/generate?year=${year}&month=${month}`
  )
  return response.data
}

export const updateMetricMinMax = async (id, minValue, maxValue) => {
  const params = new URLSearchParams()
  if (minValue !== null && minValue !== '') params.append('minValue', minValue)
  if (maxValue !== null && maxValue !== '') params.append('maxValue', maxValue)
  const response = await axiosInstance.patch(`/metric/min-max/by-id/${id}?${params.toString()}`)
  return response.data
}

export const generateAllMetrics = async () => {
  const response = await axiosInstance.post('/metric-test-data/generate-all')
  return response.data
}
import axiosInstance from './axiosInstance'

export const getAllMetrics = async () => {
  const response = await axiosInstance.get('/metric')
  return response.data
}

export const getMetricById = async (id) => {
  const response = await axiosInstance.get(`/metric/id/${id}`)
  return response.data
}

export const generateManualMetricsForMonth = async (year, month) => {
  const response = await axiosInstance.post(
      `/metric-test-data/generate?year=${year}&month=${month}`
  )
  return response.data
}
import axiosInstance from './axiosInstance'

export const generateWagonsForMonth = async (year, month) => {
    const response = await axiosInstance.post(`/wagon/generate?year=${year}&month=${month}`)
    return response.data
}

export const calculateMetricsForMonth = async (year, month) => {
    const response = await axiosInstance.post(`/wagon/calculate?year=${year}&month=${month}`)
    return response.data
}
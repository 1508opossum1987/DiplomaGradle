import axiosInstance from './axiosInstance'

export const getMetricValuesByMetricId = async (metricId) => {
    try {
        const response = await axiosInstance.get(`/metric-value/metric-id/${metricId}`)
        return response.data
    } catch (error) {
        if (error.response && error.response.status === 404) {
            return []
        }
        throw error
    }
}

export const addMetricValue = async (data) => {
    const response = await axiosInstance.post('/metric-value', data)
    return response.data
}

export const deleteMetricValue = async (valueId) => {
    const response = await axiosInstance.delete(`/metric-value/${valueId}`)
    return response.data
}
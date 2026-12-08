import axiosInstance from './axiosInstance'

export const getAllBlocks = async() => {
    const response = await axiosInstance.get('/block')
    return response.data
}

export const getBlockById = async (id) => {
    const response = await axiosInstance.get(`/block/id/${id}`)
    return response.data
}
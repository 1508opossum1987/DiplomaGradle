import axiosInstance from './axiosInstance'

export const getAllBlocks = async() => {
    const response = await axiosInstance.get('/block')
    return response.data
}

export const getBlockById = async (id) => {
    const response = await axiosInstance.get(`/block/id/${id}`)
    return response.data
}

export const createBlock = async (title) => {
    const response = await axiosInstance.post('/block', title, {
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }
    })
    return response.data
}

export const deleteBlock = async (id) => {
    const response = await axiosInstance.delete(`/block/${id}`)
    return response.data
}
import axiosInstance from './axiosInstance'

export const getAllUsers = async () => {
    const response = await axiosInstance.get('/user')
    return response.data
}

export const getAllRoles = async () => {
    const response = await axiosInstance.get('/role')
    return response.data
}

export const createUser = async (data) => {
    const response = await axiosInstance.post('/user', data)
    return response.data
}

export const deleteUserByUsername = async (username) => {
    const response = await axiosInstance.delete(`/user/username/${username}`)
    return response.data
}

export const changeEnabledUser = async (username) => {
    const response = await axiosInstance.patch(`/user/username/${username}/enabled`)
    return response.data
}

export const updateUser = async (username, data) => {
    const response = await axiosInstance.put(`/user/username/${username}`, data)
    return response.data
}
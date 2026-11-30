//точка конфигурации запросов к бекенду

import axios from 'axios'

const axiosInstance = axios.create({
    baseURL: '/api',
    withCredentials: true,//параметры cookie прикладываются к каждому запросу
})

export default axiosInstance
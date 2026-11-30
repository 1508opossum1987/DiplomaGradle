//метод абстракции запросов по конкретной сущности
//здесь - текущий пользователь

import axiosInstance from './axiosInstance'

export const getCurrentUser = () => axiosInstance.get('/user/me')
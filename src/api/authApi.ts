import axiosInstance from './axiosInstance'
import { User, LoginRequest, RegisterRequest, ApiResponse } from '../utils/Types'

export const authApi = {
    // Login user
    login: async (credentials: LoginRequest): Promise<ApiResponse<User>> => {
        const response = await axiosInstance.get('/users', {
            params: {
                email: credentials.email,
                password: credentials.password
            }
        })

        const users = response.data
        if (users.length === 0) {
            throw new Error('Email hoặc mật khẩu không đúng')
        }

        return {
            data: users[0],
            message: 'Đăng nhập thành công'
        }
    },

    // Register user
    register: async (userData: RegisterRequest): Promise<ApiResponse<User>> => {
        // Check if user already exists
        const checkResponse = await axiosInstance.get('/users', {
            params: {
                email: userData.email
            }
        })

        if (checkResponse.data.length > 0) {
            throw new Error('Email đã được sử dụng')
        }

        // Create new user
        const newUser = {
            id: Date.now(), // Simple ID generation
            username: userData.username,
            email: userData.email,
            password: userData.password,
            created_at: new Date().toISOString()
        }

        const response = await axiosInstance.post('/users', newUser)

        return {
            data: response.data,
            message: 'Đăng ký thành công'
        }
    },

    // Get user by ID
    getUserById: async (id: number): Promise<User> => {
        const response = await axiosInstance.get(`/users/${id}`)
        return response.data
    },

    // Get current user from token
    getCurrentUser: async (): Promise<User> => {
        const token = localStorage.getItem('token')
        if (!token) {
            throw new Error('Token không tồn tại')
        }

        const userId = parseInt(token)
        return await authApi.getUserById(userId)
    }
}

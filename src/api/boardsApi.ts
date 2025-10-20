import axiosInstance from './axiosInstance'
import { Board, CreateBoardRequest, UpdateBoardRequest, ApiResponse } from '../utils/Types'

export const boardsApi = {
    // Get all boards for a user
    getBoardsByUserId: async (userId: number): Promise<Board[]> => {
        const response = await axiosInstance.get('/boards', {
            params: {
                user_id: userId
            }
        })
        return response.data
    },

    // Get board by ID
    getBoardById: async (id: number): Promise<Board> => {
        const response = await axiosInstance.get(`/boards/${id}`)
        return response.data
    },

    // Create new board
    createBoard: async (boardData: CreateBoardRequest): Promise<ApiResponse<Board>> => {
        const newBoard = {
            id: Date.now(), // Simple ID generation
            user_id: parseInt(localStorage.getItem('token') || '0'),
            title: boardData.title,
            description: boardData.description || '',
            backdrop: boardData.backdrop || 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800&h=600&fit=crop',
            is_starred: boardData.is_starred || false,
            created_at: new Date().toISOString()
        }

        const response = await axiosInstance.post('/boards', newBoard)

        return {
            data: response.data,
            message: 'Tạo board thành công'
        }
    },

    // Update board
    updateBoard: async (boardData: UpdateBoardRequest): Promise<ApiResponse<Board>> => {
        const response = await axiosInstance.patch(`/boards/${boardData.id}`, boardData)

        return {
            data: response.data,
            message: 'Cập nhật board thành công'
        }
    },

    // Delete board
    deleteBoard: async (id: number): Promise<ApiResponse<void>> => {
        await axiosInstance.delete(`/boards/${id}`)

        return {
            data: undefined,
            message: 'Xóa board thành công'
        }
    },

    // Toggle star status
    toggleStar: async (id: number, isStarred: boolean): Promise<ApiResponse<Board>> => {
        const response = await axiosInstance.patch(`/boards/${id}`, {
            is_starred: isStarred
        })

        return {
            data: response.data,
            message: isStarred ? 'Đã thêm vào danh sách yêu thích' : 'Đã bỏ khỏi danh sách yêu thích'
        }
    }
}

import axiosInstance from './axiosInstance'
import { List, CreateListRequest, UpdateListRequest, ApiResponse } from '../utils/Types'

export const listsApi = {
    // Get all lists for a board
    getListsByBoardId: async (boardId: number): Promise<List[]> => {
        const response = await axiosInstance.get('/lists', {
            params: {
                board_id: boardId
            }
        })
        return response.data
    },

    // Get list by ID
    getListById: async (id: number): Promise<List> => {
        const response = await axiosInstance.get(`/lists/${id}`)
        return response.data
    },

    // Create new list
    createList: async (listData: CreateListRequest): Promise<ApiResponse<List>> => {
        const newList = {
            id: Date.now(), // Simple ID generation
            board_id: listData.board_id,
            title: listData.title,
            created_at: new Date().toISOString()
        }

        const response = await axiosInstance.post('/lists', newList)

        return {
            data: response.data,
            message: 'Tạo danh sách thành công'
        }
    },

    // Update list
    updateList: async (listData: UpdateListRequest): Promise<ApiResponse<List>> => {
        const response = await axiosInstance.patch(`/lists/${listData.id}`, {
            title: listData.title
        })

        return {
            data: response.data,
            message: 'Cập nhật danh sách thành công'
        }
    },

    // Delete list
    deleteList: async (id: number): Promise<ApiResponse<void>> => {
        await axiosInstance.delete(`/lists/${id}`)

        return {
            data: undefined,
            message: 'Xóa danh sách thành công'
        }
    }
}

import axiosInstance from './axiosInstance'
import { Tag, CreateTagRequest, UpdateTagRequest, ApiResponse } from '../utils/Types'

export const tagsApi = {
    // Get all tags for a task
    getTagsByTaskId: async (taskId: number): Promise<Tag[]> => {
        const response = await axiosInstance.get('/tags', {
            params: {
                task_id: taskId
            }
        })
        return response.data
    },

    // Get all tags (for filtering in frontend)
    getAllTags: async (): Promise<Tag[]> => {
        const response = await axiosInstance.get('/tags')
        return response.data
    },

    // Get tag by ID
    getTagById: async (id: number): Promise<Tag> => {
        const response = await axiosInstance.get(`/tags/${id}`)
        return response.data
    },

    // Create new tag
    createTag: async (tagData: CreateTagRequest): Promise<ApiResponse<Tag>> => {
        const newTag = {
            id: Date.now(), // Simple ID generation
            task_id: tagData.task_id,
            content: tagData.content,
            color: tagData.color
        }

        const response = await axiosInstance.post('/tags', newTag)

        return {
            data: response.data,
            message: 'Tạo tag thành công'
        }
    },

    // Update tag
    updateTag: async (tagData: UpdateTagRequest): Promise<ApiResponse<Tag>> => {
        const response = await axiosInstance.patch(`/tags/${tagData.id}`, {
            content: tagData.content,
            color: tagData.color
        })

        return {
            data: response.data,
            message: 'Cập nhật tag thành công'
        }
    },

    // Delete tag
    deleteTag: async (id: number): Promise<ApiResponse<void>> => {
        await axiosInstance.delete(`/tags/${id}`)

        return {
            data: undefined,
            message: 'Xóa tag thành công'
        }
    }
}

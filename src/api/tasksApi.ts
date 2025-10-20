import axiosInstance from './axiosInstance'
import { Task, CreateTaskRequest, UpdateTaskRequest, ApiResponse } from '../utils/Types'

export const tasksApi = {
    // Get all tasks for a list
    getTasksByListId: async (listId: number): Promise<Task[]> => {
        const response = await axiosInstance.get('/tasks', {
            params: {
                list_id: listId
            }
        })
        return response.data
    },

    // Get all tasks for a board
    getTasksByBoardId: async (boardId: number): Promise<Task[]> => {
        // Since json-server doesn't support nested queries, we'll get all tasks
        // and filter them by board_id through the lists relationship
        const response = await axiosInstance.get('/tasks')
        const allTasks = response.data

        // We need to get lists for this board first to filter tasks
        const listsResponse = await axiosInstance.get('/lists', {
            params: {
                board_id: boardId
            }
        })
        const boardLists = listsResponse.data
        const listIds = boardLists.map((list: any) => list.id)

        // Filter tasks that belong to lists in this board
        return allTasks.filter((task: Task) => listIds.includes(task.list_id))
    },

    // Get task by ID
    getTaskById: async (id: number): Promise<Task> => {
        const response = await axiosInstance.get(`/tasks/${id}`)
        return response.data
    },

    // Create new task
    createTask: async (taskData: CreateTaskRequest): Promise<ApiResponse<Task>> => {
        const newTask = {
            id: Date.now(), // Simple ID generation
            list_id: taskData.list_id,
            title: taskData.title,
            description: taskData.description || '',
            status: taskData.status || 'pending',
            due_date: taskData.due_date || '',
            created_at: new Date().toISOString()
        }

        const response = await axiosInstance.post('/tasks', newTask)

        return {
            data: response.data,
            message: 'Tạo task thành công'
        }
    },

    // Update task
    updateTask: async (taskData: UpdateTaskRequest): Promise<ApiResponse<Task>> => {
        const response = await axiosInstance.patch(`/tasks/${taskData.id}`, taskData)

        return {
            data: response.data,
            message: 'Cập nhật task thành công'
        }
    },

    // Delete task
    deleteTask: async (id: number): Promise<ApiResponse<void>> => {
        await axiosInstance.delete(`/tasks/${id}`)

        return {
            data: undefined,
            message: 'Xóa task thành công'
        }
    },

    // Toggle task status
    toggleTaskStatus: async (id: number, status: 'pending' | 'complete'): Promise<ApiResponse<Task>> => {
        const response = await axiosInstance.patch(`/tasks/${id}`, {
            status: status
        })

        return {
            data: response.data,
            message: status === 'complete' ? 'Đã hoàn thành task' : 'Đã đánh dấu task chưa hoàn thành'
        }
    }
}

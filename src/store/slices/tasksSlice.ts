import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { tasksApi } from '../../api/tasksApi'
import { Task, CreateTaskRequest, UpdateTaskRequest, TasksState } from '../../utils/Types'

// Async thunks
export const fetchTasks = createAsyncThunk(
    'tasks/fetchTasks',
    async (boardId: number, { rejectWithValue }) => {
        try {
            const tasks = await tasksApi.getTasksByBoardId(boardId)
            return tasks
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const createTask = createAsyncThunk(
    'tasks/createTask',
    async (taskData: CreateTaskRequest, { rejectWithValue }) => {
        try {
            const response = await tasksApi.createTask(taskData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateTask = createAsyncThunk(
    'tasks/updateTask',
    async (taskData: UpdateTaskRequest, { rejectWithValue }) => {
        try {
            const response = await tasksApi.updateTask(taskData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const deleteTask = createAsyncThunk(
    'tasks/deleteTask',
    async (id: number, { rejectWithValue }) => {
        try {
            await tasksApi.deleteTask(id)
            return id
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const toggleTaskStatus = createAsyncThunk(
    'tasks/toggleTaskStatus',
    async ({ id, status }: { id: number; status: 'pending' | 'complete' }, { rejectWithValue }) => {
        try {
            const response = await tasksApi.toggleTaskStatus(id, status)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState: TasksState = {
    tasks: [],
    isLoading: false,
    error: null,
}

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch tasks
            .addCase(fetchTasks.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
                state.isLoading = false
                state.tasks = action.payload
            })
            .addCase(fetchTasks.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Create task
            .addCase(createTask.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(createTask.fulfilled, (state, action) => {
                state.isLoading = false
                state.tasks.push(action.payload)
            })
            .addCase(createTask.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Update task
            .addCase(updateTask.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(updateTask.fulfilled, (state, action) => {
                state.isLoading = false
                const index = state.tasks.findIndex(task => task.id === action.payload.id)
                if (index !== -1) {
                    state.tasks[index] = action.payload
                }
            })
            .addCase(updateTask.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Delete task
            .addCase(deleteTask.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(deleteTask.fulfilled, (state, action) => {
                state.isLoading = false
                state.tasks = state.tasks.filter(task => task.id !== action.payload)
            })
            .addCase(deleteTask.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Toggle task status
            .addCase(toggleTaskStatus.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(toggleTaskStatus.fulfilled, (state, action) => {
                state.isLoading = false
                const index = state.tasks.findIndex(task => task.id === action.payload.id)
                if (index !== -1) {
                    state.tasks[index] = action.payload
                }
            })
            .addCase(toggleTaskStatus.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
    },
})

export const { clearError } = tasksSlice.actions
export default tasksSlice.reducer

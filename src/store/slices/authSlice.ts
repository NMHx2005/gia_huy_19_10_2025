import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authApi } from '../../api/authApi'
import { User, LoginRequest, RegisterRequest, AuthState } from '../../utils/Types'

// Async thunks
export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (credentials: LoginRequest, { rejectWithValue }) => {
        try {
            const response = await authApi.login(credentials)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const registerUser = createAsyncThunk(
    'auth/registerUser',
    async (userData: RegisterRequest, { rejectWithValue }) => {
        try {
            const response = await authApi.register(userData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const getCurrentUser = createAsyncThunk(
    'auth/getCurrentUser',
    async (_, { rejectWithValue }) => {
        try {
            const user = await authApi.getCurrentUser()
            return user
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState: AuthState = {
    user: null,
    token: localStorage.getItem('token'),
    isLoading: false,
    error: null,
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null
            state.token = null
            state.error = null
            localStorage.removeItem('token')
        },
        clearError: (state) => {
            state.error = null
        },
        setToken: (state, action) => {
            state.token = action.payload
            localStorage.setItem('token', action.payload)
        },
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.user = action.payload
                state.token = action.payload.id.toString()
                localStorage.setItem('token', action.payload.id.toString())
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Register
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.user = action.payload
                state.token = action.payload.id.toString()
                localStorage.setItem('token', action.payload.id.toString())
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Get current user
            .addCase(getCurrentUser.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(getCurrentUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.user = action.payload
            })
            .addCase(getCurrentUser.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
                state.token = null
                localStorage.removeItem('token')
            })
    },
})

export const { logout, clearError, setToken } = authSlice.actions
export default authSlice.reducer

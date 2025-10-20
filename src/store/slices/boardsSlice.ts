import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { boardsApi } from '../../api/boardsApi'
import { Board, CreateBoardRequest, UpdateBoardRequest, BoardsState } from '../../utils/Types'

// Async thunks
export const fetchBoards = createAsyncThunk(
    'boards/fetchBoards',
    async (userId: number, { rejectWithValue }) => {
        try {
            const boards = await boardsApi.getBoardsByUserId(userId)
            return boards
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const createBoard = createAsyncThunk(
    'boards/createBoard',
    async (boardData: CreateBoardRequest, { rejectWithValue }) => {
        try {
            const response = await boardsApi.createBoard(boardData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateBoard = createAsyncThunk(
    'boards/updateBoard',
    async (boardData: UpdateBoardRequest, { rejectWithValue }) => {
        try {
            const response = await boardsApi.updateBoard(boardData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const deleteBoard = createAsyncThunk(
    'boards/deleteBoard',
    async (id: number, { rejectWithValue }) => {
        try {
            await boardsApi.deleteBoard(id)
            return id
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const toggleStarBoard = createAsyncThunk(
    'boards/toggleStarBoard',
    async ({ id, isStarred }: { id: number; isStarred: boolean }, { rejectWithValue }) => {
        try {
            const response = await boardsApi.toggleStar(id, isStarred)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState: BoardsState = {
    boards: [],
    isLoading: false,
    error: null,
}

const boardsSlice = createSlice({
    name: 'boards',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch boards
            .addCase(fetchBoards.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(fetchBoards.fulfilled, (state, action) => {
                state.isLoading = false
                state.boards = action.payload
            })
            .addCase(fetchBoards.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Create board
            .addCase(createBoard.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(createBoard.fulfilled, (state, action) => {
                state.isLoading = false
                state.boards.push(action.payload)
            })
            .addCase(createBoard.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Update board
            .addCase(updateBoard.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(updateBoard.fulfilled, (state, action) => {
                state.isLoading = false
                const index = state.boards.findIndex(board => board.id === action.payload.id)
                if (index !== -1) {
                    state.boards[index] = action.payload
                }
            })
            .addCase(updateBoard.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Delete board
            .addCase(deleteBoard.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(deleteBoard.fulfilled, (state, action) => {
                state.isLoading = false
                state.boards = state.boards.filter(board => board.id !== action.payload)
            })
            .addCase(deleteBoard.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Toggle star
            .addCase(toggleStarBoard.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(toggleStarBoard.fulfilled, (state, action) => {
                state.isLoading = false
                const index = state.boards.findIndex(board => board.id === action.payload.id)
                if (index !== -1) {
                    state.boards[index] = action.payload
                }
            })
            .addCase(toggleStarBoard.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
    },
})

export const { clearError } = boardsSlice.actions
export default boardsSlice.reducer

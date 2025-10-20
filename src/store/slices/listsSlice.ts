import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { listsApi } from '../../api/listsApi'
import { List, CreateListRequest, UpdateListRequest, ListsState } from '../../utils/Types'

// Async thunks
export const fetchLists = createAsyncThunk(
    'lists/fetchLists',
    async (boardId: number, { rejectWithValue }) => {
        try {
            const lists = await listsApi.getListsByBoardId(boardId)
            return lists
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const createList = createAsyncThunk(
    'lists/createList',
    async (listData: CreateListRequest, { rejectWithValue }) => {
        try {
            const response = await listsApi.createList(listData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateList = createAsyncThunk(
    'lists/updateList',
    async (listData: UpdateListRequest, { rejectWithValue }) => {
        try {
            const response = await listsApi.updateList(listData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const deleteList = createAsyncThunk(
    'lists/deleteList',
    async (id: number, { rejectWithValue }) => {
        try {
            await listsApi.deleteList(id)
            return id
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState: ListsState = {
    lists: [],
    isLoading: false,
    error: null,
}

const listsSlice = createSlice({
    name: 'lists',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch lists
            .addCase(fetchLists.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(fetchLists.fulfilled, (state, action) => {
                state.isLoading = false
                state.lists = action.payload
            })
            .addCase(fetchLists.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Create list
            .addCase(createList.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(createList.fulfilled, (state, action) => {
                state.isLoading = false
                state.lists.push(action.payload)
            })
            .addCase(createList.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Update list
            .addCase(updateList.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(updateList.fulfilled, (state, action) => {
                state.isLoading = false
                const index = state.lists.findIndex(list => list.id === action.payload.id)
                if (index !== -1) {
                    state.lists[index] = action.payload
                }
            })
            .addCase(updateList.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Delete list
            .addCase(deleteList.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(deleteList.fulfilled, (state, action) => {
                state.isLoading = false
                state.lists = state.lists.filter(list => list.id !== action.payload)
            })
            .addCase(deleteList.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
    },
})

export const { clearError } = listsSlice.actions
export default listsSlice.reducer

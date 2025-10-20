import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { tagsApi } from '../../api/tagsApi'
import { Tag, CreateTagRequest, UpdateTagRequest, TagsState } from '../../utils/Types'

// Async thunks
export const fetchTags = createAsyncThunk(
    'tags/fetchTags',
    async (_, { rejectWithValue }) => {
        try {
            const tags = await tagsApi.getAllTags()
            return tags
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const createTag = createAsyncThunk(
    'tags/createTag',
    async (tagData: CreateTagRequest, { rejectWithValue }) => {
        try {
            const response = await tagsApi.createTag(tagData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateTag = createAsyncThunk(
    'tags/updateTag',
    async (tagData: UpdateTagRequest, { rejectWithValue }) => {
        try {
            const response = await tagsApi.updateTag(tagData)
            return response.data
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

export const deleteTag = createAsyncThunk(
    'tags/deleteTag',
    async (id: number, { rejectWithValue }) => {
        try {
            await tagsApi.deleteTag(id)
            return id
        } catch (error: any) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState: TagsState = {
    tags: [],
    isLoading: false,
    error: null,
}

const tagsSlice = createSlice({
    name: 'tags',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch tags
            .addCase(fetchTags.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(fetchTags.fulfilled, (state, action) => {
                state.isLoading = false
                state.tags = action.payload
            })
            .addCase(fetchTags.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Create tag
            .addCase(createTag.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(createTag.fulfilled, (state, action) => {
                state.isLoading = false
                state.tags.push(action.payload)
            })
            .addCase(createTag.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Update tag
            .addCase(updateTag.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(updateTag.fulfilled, (state, action) => {
                state.isLoading = false
                const index = state.tags.findIndex(tag => tag.id === action.payload.id)
                if (index !== -1) {
                    state.tags[index] = action.payload
                }
            })
            .addCase(updateTag.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
            // Delete tag
            .addCase(deleteTag.pending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addCase(deleteTag.fulfilled, (state, action) => {
                state.isLoading = false
                state.tags = state.tags.filter(tag => tag.id !== action.payload)
            })
            .addCase(deleteTag.rejected, (state, action) => {
                state.isLoading = false
                state.error = action.payload as string
            })
    },
})

export const { clearError } = tagsSlice.actions
export default tagsSlice.reducer

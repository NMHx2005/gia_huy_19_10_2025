import { configureStore } from '@reduxjs/toolkit'
import authSlice from './slices/authSlice'
import boardsSlice from './slices/boardsSlice'
import listsSlice from './slices/listsSlice'
import tasksSlice from './slices/tasksSlice'
import tagsSlice from './slices/tagsSlice'

export const store = configureStore({
    reducer: {
        auth: authSlice,
        boards: boardsSlice,
        lists: listsSlice,
        tasks: tasksSlice,
        tags: tagsSlice,
    },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// User interface
export interface User {
    id: number
    username: string
    email: string
    password: string
    created_at: string
}

// Board interface
export interface Board {
    id: number
    user_id: number
    title: string
    description: string
    backdrop: string
    is_starred: boolean
    created_at: string
}

// List interface
export interface List {
    id: number
    board_id: number
    title: string
    created_at: string
}

// Task interface
export interface Task {
    id: number
    list_id: number
    title: string
    description: string
    status: 'pending' | 'complete'
    due_date: string
    created_at: string
}

// Tag interface
export interface Tag {
    id: number
    task_id: number
    content: string
    color: string
}

// Auth state interface
export interface AuthState {
    user: User | null
    token: string | null
    isLoading: boolean
    error: string | null
}

// Boards state interface
export interface BoardsState {
    boards: Board[]
    isLoading: boolean
    error: string | null
}

// Lists state interface
export interface ListsState {
    lists: List[]
    isLoading: boolean
    error: string | null
}

// Tasks state interface
export interface TasksState {
    tasks: Task[]
    isLoading: boolean
    error: string | null
}

// Tags state interface
export interface TagsState {
    tags: Tag[]
    isLoading: boolean
    error: string | null
}

// Root state interface
export interface RootState {
    auth: AuthState
    boards: BoardsState
    lists: ListsState
    tasks: TasksState
    tags: TagsState
}

// API Response interfaces
export interface ApiResponse<T> {
    data: T
    message?: string
}

export interface LoginRequest {
    email: string
    password: string
}

export interface RegisterRequest {
    username: string
    email: string
    password: string
}

export interface CreateBoardRequest {
    title: string
    description?: string
    backdrop?: string
    is_starred?: boolean
}

export interface UpdateBoardRequest {
    id: number
    title?: string
    description?: string
    backdrop?: string
    is_starred?: boolean
}

export interface CreateListRequest {
    board_id: number
    title: string
}

export interface UpdateListRequest {
    id: number
    title: string
}

export interface CreateTaskRequest {
    list_id: number
    title: string
    description?: string
    due_date?: string
    status?: 'pending' | 'complete'
}

export interface UpdateTaskRequest {
    id: number
    title?: string
    description?: string
    due_date?: string
    status?: 'pending' | 'complete'
    list_id?: number
}

export interface CreateTagRequest {
    task_id: number | null
    content: string
    color: string
}

export interface UpdateTagRequest {
    id: number
    content?: string
    color?: string
}

// Filter interfaces
export interface TaskFilter {
    tags?: number[]
    dueDate?: 'overdue' | 'upcoming' | 'none'
    status?: 'pending' | 'complete' | ('pending' | 'complete')[]
    search?: string
    labels?: string[]
}

// Helper functions for the application

// Format date to Vietnamese format
export const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    })
}

// Check if date is overdue
export const isOverdue = (dueDate: string): boolean => {
    return new Date(dueDate) < new Date()
}

// Check if date is upcoming (within 7 days)
export const isUpcoming = (dueDate: string): boolean => {
    const now = new Date()
    const due = new Date(dueDate)
    const diffTime = due.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays <= 7 && diffDays >= 0
}

// Generate random ID
export const generateId = (): number => {
    return Math.floor(Math.random() * 1000000) + 1
}

// Validate email format
export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

// Validate password strength
export const isValidPassword = (password: string): boolean => {
    // At least 8 characters, 1 lowercase, 1 uppercase, 1 number, 1 special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
    return passwordRegex.test(password)
}

// Default backdrop images
export const defaultBackdrops = [
    "/images/item-1.jpg",
    "/images/item-2.jpg",
    "/images/item-3.jpg",
    "/images/item-4.jpg"
]

// Default colors
export const defaultColors = [
    '#0079bf',
    '#d29034',
    '#519839',
    '#b04632',
    '#89609e',
    '#cd5a91'
]

// Get token from localStorage
export const getToken = (): string | null => {
    return localStorage.getItem('token')
}

// Set token to localStorage
export const setToken = (token: string): void => {
    localStorage.setItem('token', token)
}

// Remove token from localStorage
export const removeToken = (): void => {
    localStorage.removeItem('token')
}

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
    return !!getToken()
}

import { useState, useRef } from 'react'

export const useNotification = () => {
    const [successToast, setSuccessToast] = useState({
        visible: false,
        message: ''
    })

    const [errorToast, setErrorToast] = useState({
        visible: false,
        messages: [] as string[]
    })

    const successTimeoutRef = useRef<NodeJS.Timeout | null>(null)
    const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    const showSuccess = (message: string, duration: number = 3000) => {
        // Clear existing timeout
        if (successTimeoutRef.current) {
            clearTimeout(successTimeoutRef.current)
        }

        setSuccessToast({
            visible: true,
            message
        })

        // Auto hide after duration
        successTimeoutRef.current = setTimeout(() => {
            hideSuccess()
        }, duration)
    }

    const showError = (messages: string | string[], duration: number = 4000) => {
        // Clear existing timeout
        if (errorTimeoutRef.current) {
            clearTimeout(errorTimeoutRef.current)
        }

        setErrorToast({
            visible: true,
            messages: Array.isArray(messages) ? messages : [messages]
        })

        // Auto hide after duration
        errorTimeoutRef.current = setTimeout(() => {
            hideError()
        }, duration)
    }

    const hideSuccess = () => {
        if (successTimeoutRef.current) {
            clearTimeout(successTimeoutRef.current)
            successTimeoutRef.current = null
        }
        setSuccessToast({
            visible: false,
            message: ''
        })
    }

    const hideError = () => {
        if (errorTimeoutRef.current) {
            clearTimeout(errorTimeoutRef.current)
            errorTimeoutRef.current = null
        }
        setErrorToast({
            visible: false,
            messages: []
        })
    }

    return {
        successToast,
        errorToast,
        showSuccess,
        showError,
        hideSuccess,
        hideError
    }
}

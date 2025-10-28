import React from 'react'
import SuccessToast from './SuccessModal'
import ErrorToast from './ErrorModal'

interface NotificationContainerProps {
    successToast: {
        visible: boolean
        message: string
    }
    errorToast: {
        visible: boolean
        messages: string[]
    }
    hideSuccess: () => void
    hideError: () => void
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({
    successToast,
    errorToast,
    hideSuccess,
    hideError
}) => {
    return (
        <>
            <SuccessToast
                visible={successToast.visible}
                message={successToast.message}
                onClose={hideSuccess}
            />
            <ErrorToast
                visible={errorToast.visible}
                messages={errorToast.messages}
                onClose={hideError}
            />
        </>
    )
}

export default NotificationContainer

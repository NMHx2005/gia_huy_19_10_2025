import React from 'react'
import { CloseOutlined, MinusOutlined } from '@ant-design/icons'

interface ErrorToastProps {
    visible: boolean
    messages: string[]
    onClose: () => void
    title?: string
}

const ErrorToast: React.FC<ErrorToastProps> = ({
    visible,
    messages,
    onClose,
    title = "Error"
}) => {
    if (!visible) return null

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            background: '#fff2f0',
            borderRadius: '8px',
            padding: '0',
            border: '1px solid #ffccc7',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            minWidth: '320px',
            maxWidth: '400px',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            animation: 'slideInRight 0.3s ease-out'
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '16px'
            }}>
                {/* Error Icon */}
                <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '12px',
                    background: '#ff4d4f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                }}>
                    <MinusOutlined style={{
                        color: 'white',
                        fontSize: '14px',
                        transform: 'rotate(0deg)'
                    }} />
                </div>

                {/* Content */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                }}>
                    <div style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        color: '#000000',
                        lineHeight: '1.4'
                    }}>
                        {title}
                    </div>
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                    }}>
                        {messages.map((message, index) => (
                            <div key={index} style={{
                                fontSize: '14px',
                                color: '#000000',
                                lineHeight: '1.4'
                            }}>
                                {message}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '4px',
                        color: '#8c8c8c',
                        transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 0, 0, 0.06)'
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'none'
                    }}
                >
                    <CloseOutlined style={{ fontSize: '12px' }} />
                </button>
            </div>

            <style>
                {`
                    @keyframes slideInRight {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                `}
            </style>
        </div>
    )
}

export default ErrorToast

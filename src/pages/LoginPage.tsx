import React from 'react'
import { Form, Input, Button, Typography, Checkbox } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { loginUser } from '../store/slices/authSlice'
import { LoginRequest } from '../utils/Types'
import { useResponsive } from '../hooks/useResponsive'
import { useNotification } from '../hooks/useNotification'
import NotificationContainer from '../components/NotificationContainer'

const { Title, Text } = Typography

const LoginPage: React.FC = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()
    const { isLoading, error } = useSelector((state: RootState) => state.auth)
    const { isMobile } = useResponsive()
    const {
        successToast,
        errorToast,
        showSuccess,
        showError,
        hideSuccess,
        hideError
    } = useNotification()

    const onFinish = async (values: LoginRequest) => {
        try {
            await dispatch(loginUser(values)).unwrap()
            showSuccess('Đăng nhập thành công!')
            setTimeout(() => {
                navigate('/dashboard')
            }, 2000) // Delay 2 giây để user thấy thông báo
        } catch (error: any) {
            showError(error || 'Đăng nhập thất bại!')
        }
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f5f5f5',
            padding: '20px'
        }}>
            <div style={{
                width: '100%',
                maxWidth: 400,
                background: 'white',
                borderRadius: 8,
                padding: isMobile ? '24px' : '40px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e8e8e8'
            }}>
                {/* Logo */}
                <div style={{
                    textAlign: 'center',
                    marginBottom: 32
                }}>
                    <img
                        src="/images/logo.png"
                        alt="Logo"
                        style={{
                            objectFit: 'contain'
                        }}
                        onError={(e) => {
                            const target = e.currentTarget as HTMLImageElement
                            const fallback = target.nextElementSibling as HTMLElement
                            if (fallback) {
                                target.style.display = 'none'
                                fallback.style.display = 'block'
                            }
                        }}
                    />
                    <div style={{
                        display: 'none',
                        fontSize: 24,
                        fontWeight: 'bold',
                        color: '#333',
                        marginBottom: 8
                    }}>
                        Trello
                    </div>
                </div>

                {/* Title */}
                <div style={{
                    textAlign: 'center',
                    marginBottom: 32
                }}>
                    <Title level={2} style={{
                        fontSize: 24,
                        fontWeight: 600,
                        color: '#333',
                        margin: 0,
                        marginBottom: 8
                    }}>
                        Đăng nhập
                    </Title>
                    <Text style={{
                        fontSize: 14,
                        color: '#666'
                    }}>
                        Chào mừng bạn quay trở lại
                    </Text>
                </div>

                <Form
                    name="login"
                    onFinish={onFinish}
                    autoComplete="off"
                    size="large"
                >
                    {/* Email Field */}
                    <Form.Item
                        name="email"
                        rules={[
                            { required: true, message: 'Vui lòng nhập email!' },
                            { type: 'email', message: 'Email không hợp lệ!' }
                        ]}
                        style={{ marginBottom: 20 }}
                    >
                        <Input
                            placeholder="Email"
                            style={{
                                height: 48,
                                borderRadius: 6,
                                border: '1px solid #d9d9d9'
                            }}
                        />
                    </Form.Item>

                    {/* Password Field */}
                    <Form.Item
                        name="password"
                        rules={[
                            { required: true, message: 'Vui lòng nhập mật khẩu!' }
                        ]}
                        style={{ marginBottom: 20 }}
                    >
                        <Input.Password
                            placeholder="Mật khẩu"
                            style={{
                                height: 48,
                                borderRadius: 6,
                                border: '1px solid #d9d9d9'
                            }}
                        />
                    </Form.Item>

                    {/* Remember me checkbox */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 24
                    }}>
                        <Checkbox style={{ fontSize: 14 }}>
                            Ghi nhớ đăng nhập
                        </Checkbox>
                        <Link
                            to="/forgot-password"
                            style={{
                                color: '#1890ff',
                                textDecoration: 'none',
                                fontSize: 14
                            }}
                        >
                            Quên mật khẩu?
                        </Link>
                    </div>

                    {/* Submit Button */}
                    <Form.Item style={{ margin: 0 }}>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isLoading}
                            style={{
                                width: '100%',
                                height: 48,
                                borderRadius: 6,
                                fontSize: 16,
                                fontWeight: 500
                            }}
                        >
                            Đăng nhập
                        </Button>
                    </Form.Item>
                </Form>

                {/* Footer Link */}
                <div style={{
                    marginTop: 24,
                    textAlign: 'center'
                }}>
                    <Text style={{
                        fontSize: 14,
                        color: '#666'
                    }}>
                        Chưa có tài khoản?{' '}
                        <Link to="/register" style={{
                            color: '#1890ff',
                            textDecoration: 'none',
                            fontWeight: 500
                        }}>
                            Đăng ký ngay
                        </Link>
                    </Text>
                </div>

                {/* Copyright */}
                <div style={{
                    marginTop: 32,
                    textAlign: 'center',
                    fontSize: 12,
                    color: '#999'
                }}>
                    © 2025 - Rikkei Education
                </div>
            </div>

            {/* Notification Toasts */}
            <NotificationContainer
                successToast={successToast}
                errorToast={errorToast}
                hideSuccess={hideSuccess}
                hideError={hideError}
            />
        </div>
    )
}

export default LoginPage

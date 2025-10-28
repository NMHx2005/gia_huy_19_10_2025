import React from 'react'
import { Form, Input, Button, Typography } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { registerUser } from '../store/slices/authSlice'
import { RegisterRequest } from '../utils/Types'
import { useResponsive } from '../hooks/useResponsive'
import { useNotification } from '../hooks/useNotification'
import NotificationContainer from '../components/NotificationContainer'

const { Title, Text } = Typography

const RegisterPage: React.FC = () => {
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

    const onFinish = async (values: RegisterRequest & { confirmPassword: string }) => {
        if (values.password !== values.confirmPassword) {
            showError('Mật khẩu xác nhận không khớp!')
            return
        }

        try {
            await dispatch(registerUser({
                username: values.username,
                email: values.email,
                password: values.password
            })).unwrap()
            showSuccess('Đăng ký thành công!')
            setTimeout(() => {
                navigate('/login')
            }, 2000) // Delay 2 giây để user thấy thông báo
        } catch (error: any) {
            showError(error || 'Đăng ký thất bại!')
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
                maxWidth: 420,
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
                        Đăng ký
                    </Title>
                    <Text style={{
                        fontSize: 14,
                        color: '#666'
                    }}>
                        Tạo tài khoản mới
                    </Text>
                </div>

                <Form
                    name="register"
                    onFinish={onFinish}
                    autoComplete="off"
                    size="large"
                >
                    {/* Username Field */}
                    <Form.Item
                        name="username"
                        rules={[
                            { required: true, message: 'Vui lòng nhập tên người dùng!' },
                            { min: 3, message: 'Tên người dùng phải có ít nhất 3 ký tự!' }
                        ]}
                        style={{ marginBottom: 20 }}
                    >
                        <Input
                            placeholder="Tên người dùng"
                            style={{
                                height: 48,
                                borderRadius: 6,
                                border: '1px solid #d9d9d9'
                            }}
                        />
                    </Form.Item>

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
                            { required: true, message: 'Vui lòng nhập mật khẩu!' },
                            { min: 8, message: 'Mật khẩu phải có ít nhất 8 ký tự!' },
                            {
                                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                                message: 'Mật khẩu phải có ít nhất 1 chữ thường, 1 chữ hoa, 1 số và 1 ký tự đặc biệt!'
                            }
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

                    {/* Confirm Password Field */}
                    <Form.Item
                        name="confirmPassword"
                        rules={[
                            { required: true, message: 'Vui lòng xác nhận mật khẩu!' }
                        ]}
                        style={{ marginBottom: 24 }}
                    >
                        <Input.Password
                            placeholder="Xác nhận mật khẩu"
                            style={{
                                height: 48,
                                borderRadius: 6,
                                border: '1px solid #d9d9d9'
                            }}
                        />
                    </Form.Item>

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
                            Đăng ký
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
                        Đã có tài khoản?{' '}
                        <Link to="/login" style={{
                            color: '#1890ff',
                            textDecoration: 'none',
                            fontWeight: 500
                        }}>
                            Đăng nhập ngay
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

export default RegisterPage

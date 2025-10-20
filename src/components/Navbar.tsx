import React from 'react'
import { Layout, Typography, Button, Avatar, Dropdown } from 'antd'
import { UserOutlined, LogoutOutlined, SettingOutlined, MenuOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { logout } from '../store/slices/authSlice'
import { useResponsive } from '../hooks/useResponsive'
// @ts-ignore
import logo from '../assets/images/logo.png'

const { Header } = Layout
const { Title } = Typography

interface NavbarProps {
    onToggleSidebar?: () => void
}

const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
    const dispatch = useDispatch<AppDispatch>()
    const { user } = useSelector((state: RootState) => state.auth)
    const { isMobile } = useResponsive()

    const handleLogout = () => {
        dispatch(logout())
    }

    const menuItems = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: 'Thông tin cá nhân',
        },
        {
            key: 'settings',
            icon: <SettingOutlined />,
            label: 'Cài đặt',
        },
        {
            type: 'divider' as const,
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Đăng xuất',
            onClick: handleLogout,
        },
    ]

    return (
        <Header style={{
            background: '#fff',
            padding: isMobile ? '0 12px' : '0 24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {isMobile && onToggleSidebar && (
                    <Button
                        type="text"
                        icon={<MenuOutlined />}
                        onClick={onToggleSidebar}
                        style={{
                            width: '32px',
                            height: '32px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    />
                )}
                <img
                    src={logo}
                    alt="logo"
                    style={{
                        objectFit: 'contain'
                    }}
                />
            </div>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: isMobile ? 8 : 16
            }}>
                {!isMobile && (
                    <span style={{ fontSize: 16 }}>
                        Xin chào, {user?.username}
                    </span>
                )}
                <Dropdown menu={{ items: menuItems }} placement="bottomRight">
                    <Avatar
                        icon={<UserOutlined />}
                        style={{
                            cursor: 'pointer',
                            width: isMobile ? 32 : 40,
                            height: isMobile ? 32 : 40
                        }}
                    />
                </Dropdown>
            </div>
        </Header>
    )
}

export default Navbar

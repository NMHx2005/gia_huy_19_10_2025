import React, { useEffect, useState } from 'react'
import { Layout, Typography, Divider, Button } from 'antd'
import {
    AppstoreOutlined,
    StarOutlined,
    FolderOutlined,
    SettingOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '../store'
import { logout } from '../store/slices/authSlice'
import { fetchBoards } from '../store/slices/boardsSlice'
import { useResponsive } from '../hooks/useResponsive'

const { Sider } = Layout
const { Text } = Typography

interface SidebarProps {
    collapsed?: boolean
    onCollapse?: (collapsed: boolean) => void
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed: externalCollapsed, onCollapse }) => {
    const navigate = useNavigate()
    const location = useLocation()
    const dispatch = useDispatch<AppDispatch>()
    const { boards } = useSelector((state: RootState) => state.boards)
    const { user } = useSelector((state: RootState) => state.auth)
    const { isMobile } = useResponsive()
    const [internalCollapsed, setInternalCollapsed] = useState(isMobile)

    const collapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchBoards(user.id))
        }
    }, [dispatch, user?.id])

    useEffect(() => {
        if (externalCollapsed === undefined) {
            // Only auto-collapse on mobile, keep expanded on desktop
            setInternalCollapsed(isMobile)
        }
    }, [isMobile, externalCollapsed])

    const workspaceItems = [
        {
            key: '/dashboard',
            icon: <AppstoreOutlined />,
            label: 'Boards',
        },
        {
            key: '/dashboard/starred',
            icon: <StarOutlined />,
            label: 'Starred Boards',
        },
        {
            key: '/dashboard/closed',
            icon: <FolderOutlined />,
            label: 'Closed Boards',
        },
    ]

    const settingsItems = [
        {
            key: '/settings',
            icon: <SettingOutlined />,
            label: 'Settings',
        },
        {
            key: '/logout',
            icon: <LogoutOutlined />,
            label: 'Sign out',
        },
    ]

    const handleMenuClick = ({ key }: { key: string }) => {
        if (key === '/logout') {
            dispatch(logout())
            navigate('/login')
        } else {
            navigate(key)
        }
    }

    const getSelectedKey = () => {
        if (location.pathname === '/dashboard' || location.pathname === '/dashboard/') {
            return '/dashboard'
        }
        return location.pathname
    }

    // Check if we're on a board detail page
    const isBoardDetailPage = () => {
        return location.pathname.includes('/dashboard/boards/')
    }

    return (
        <Sider
            collapsed={collapsed}
            collapsible
            trigger={null}
            width={240}
            collapsedWidth={isMobile ? 0 : 80}
            style={{
                background: '#f8f9fa',
                borderRight: '1px solid #dee2e6',
                height: '100vh',
            }}
        >
            {!collapsed && (
                <div style={{ padding: '0' }}>
                    {/* Your workspaces section */}
                    <div style={{
                        padding: isMobile ? '20px 12px 12px 12px' : '40px 16px 16px 16px'
                    }}>
                        <Text
                            style={{
                                fontSize: isMobile ? '12px' : '14px',
                                fontWeight: 600,
                                color: 'rgba(33, 37, 41, 0.75)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}
                        >
                            Your workspaces
                        </Text>
                    </div>

                    {/* Workspace menu */}
                    <div style={{
                        paddingLeft: isMobile ? '12px' : '16px',
                        paddingRight: isMobile ? '12px' : '16px'
                    }}>
                        {workspaceItems.map((item) => (
                            <div
                                key={item.key}
                                onClick={() => handleMenuClick({ key: item.key })}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: isMobile ? '6px 8px' : '8px 12px',
                                    marginBottom: '0px',
                                    cursor: 'pointer',
                                    borderRadius: '4px',
                                    backgroundColor: getSelectedKey() === item.key ? '#e3f2fd' : 'transparent',
                                    color: '#0d6efd',
                                    transition: 'all 0.2s ease',
                                    height: isMobile ? '36px' : '40px'
                                }}
                                onMouseEnter={(e) => {
                                    if (getSelectedKey() !== item.key) {
                                        e.currentTarget.style.backgroundColor = '#f8f9fa'
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (getSelectedKey() !== item.key) {
                                        e.currentTarget.style.backgroundColor = 'transparent'
                                    }
                                }}
                            >
                                <span style={{
                                    marginRight: isMobile ? '8px' : '12px',
                                    fontSize: isMobile ? '14px' : '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {item.icon}
                                </span>
                                <span style={{
                                    fontSize: isMobile ? '12px' : '14px',
                                    fontWeight: 400
                                }}>
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Your boards section - Only show on board detail pages */}
                    {isBoardDetailPage() && (
                        <div style={{
                            padding: isMobile ? '12px' : '16px'
                        }}>
                            <Text
                                style={{
                                    fontSize: isMobile ? '12px' : '14px',
                                    fontWeight: 600,
                                    color: 'rgba(33, 37, 41, 0.75)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    marginBottom: '8px',
                                    display: 'block'
                                }}
                            >
                                Your boards
                            </Text>
                            {boards.slice(0, 5).map((board) => (
                                <div
                                    key={board.id}
                                    onClick={() => navigate(`/dashboard/boards/${board.id}`)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: isMobile ? '4px 6px' : '6px 8px',
                                        marginBottom: '2px',
                                        cursor: 'pointer',
                                        borderRadius: '4px',
                                        backgroundColor: location.pathname === `/dashboard/boards/${board.id}` ? '#e3f2fd' : 'transparent',
                                        color: '#0d6efd',
                                        transition: 'all 0.2s ease',
                                        fontSize: isMobile ? '11px' : '13px',
                                        fontWeight: 400
                                    }}
                                    onMouseEnter={(e) => {
                                        if (location.pathname !== `/dashboard/boards/${board.id}`) {
                                            e.currentTarget.style.backgroundColor = '#f8f9fa'
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (location.pathname !== `/dashboard/boards/${board.id}`) {
                                            e.currentTarget.style.backgroundColor = 'transparent'
                                        }
                                    }}
                                >
                                    <span style={{
                                        marginRight: isMobile ? '6px' : '8px',
                                        fontSize: isMobile ? '10px' : '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: isMobile ? '10px' : '12px',
                                        height: isMobile ? '10px' : '12px',
                                        borderRadius: '2px',
                                        backgroundColor: board.is_starred ? '#ffd700' : '#dee2e6'
                                    }}>
                                        {board.is_starred && '★'}
                                    </span>
                                    <span style={{
                                        fontSize: isMobile ? '11px' : '13px',
                                        fontWeight: 400,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        maxWidth: isMobile ? '140px' : '180px'
                                    }}>
                                        {board.title}
                                    </span>
                                </div>
                            ))}
                            {boards.length > 5 && (
                                <div
                                    onClick={() => navigate('/dashboard')}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: isMobile ? '4px 6px' : '6px 8px',
                                        cursor: 'pointer',
                                        borderRadius: '4px',
                                        backgroundColor: 'transparent',
                                        color: '#6c757d',
                                        transition: 'all 0.2s ease',
                                        fontSize: isMobile ? '10px' : '12px',
                                        fontWeight: 400,
                                        fontStyle: 'italic'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#f8f9fa'
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'transparent'
                                    }}
                                >
                                    + {boards.length - 5} more boards
                                </div>
                            )}
                        </div>
                    )}

                    {/* Separator - Only show when not on board detail page */}
                    {!isBoardDetailPage() && (
                        <Divider style={{
                            margin: isMobile ? '16px 12px' : '24px 16px',
                            borderColor: '#212529',
                            opacity: 0.1
                        }} />
                    )}

                    {/* Settings menu - Only show when not on board detail page */}
                    {!isBoardDetailPage() && (
                        <div style={{
                            paddingLeft: isMobile ? '12px' : '16px',
                            paddingRight: isMobile ? '12px' : '16px'
                        }}>
                            {settingsItems.map((item) => (
                                <div
                                    key={item.key}
                                    onClick={() => handleMenuClick({ key: item.key })}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: isMobile ? '6px 8px' : '8px 12px',
                                        marginBottom: '0px',
                                        cursor: 'pointer',
                                        borderRadius: '4px',
                                        backgroundColor: 'transparent',
                                        color: '#0d6efd',
                                        transition: 'all 0.2s ease',
                                        height: isMobile ? '36px' : '40px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#f8f9fa'
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'transparent'
                                    }}
                                >
                                    <span style={{
                                        marginRight: isMobile ? '8px' : '12px',
                                        fontSize: isMobile ? '14px' : '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        {item.icon}
                                    </span>
                                    <span style={{
                                        fontSize: isMobile ? '12px' : '14px',
                                        fontWeight: 400
                                    }}>
                                        {item.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Toggle Button - Only show on mobile */}
            {isMobile && (
                <div style={{
                    position: 'absolute',
                    top: '16px',
                    right: collapsed ? '8px' : '16px',
                    zIndex: 1000
                }}>
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => {
                            if (onCollapse) {
                                onCollapse(!collapsed)
                            } else {
                                setInternalCollapsed(!collapsed)
                            }
                        }}
                        style={{
                            background: 'rgba(255, 255, 255, 0.8)',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            width: '32px',
                            height: '32px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    />
                </div>
            )}
        </Sider>
    )
}

export default Sidebar

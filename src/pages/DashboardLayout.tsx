import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout, message } from 'antd'
import { useDispatch, useSelector } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { getCurrentUser } from '../store/slices/authSlice'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import WorkspacePage from './WorkspacePage'
import BoardDetailPage from './BoardDetailPage'
import { useResponsive } from '../hooks/useResponsive'

const { Content } = Layout

const DashboardLayout: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>()
    const { user, token, isLoading } = useSelector((state: RootState) => state.auth)
    const { isMobile } = useResponsive()
    const [sidebarCollapsed, setSidebarCollapsed] = useState(isMobile)

    useEffect(() => {
        if (token && !user) {
            dispatch(getCurrentUser())
        }
    }, [dispatch, token, user])

    useEffect(() => {
        setSidebarCollapsed(isMobile)
    }, [isMobile])

    if (!token) {
        return <Navigate to="/login" replace />
    }

    if (isLoading) {
        return (
            <div style={{
                height: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div>Đang tải...</div>
            </div>
        )
    }

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Navbar onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} />
            <Layout>
                <Sidebar
                    collapsed={sidebarCollapsed}
                    onCollapse={setSidebarCollapsed}
                />
                <Layout style={{
                    padding: isMobile ? '0 12px 12px' : '0 24px 24px'
                }}>
                    <Content
                        style={{
                            padding: isMobile ? 12 : 24,
                            margin: 0,
                            minHeight: 280,
                            background: '#f0f2f5',
                        }}
                    >
                        <Routes>
                            <Route path="/" element={<WorkspacePage />} />
                            <Route path="/starred" element={<WorkspacePage />} />
                            <Route path="/closed" element={<WorkspacePage />} />
                            <Route path="/boards/:boardId" element={<BoardDetailPage />} />
                        </Routes>
                    </Content>
                </Layout>
            </Layout>
        </Layout>
    )
}

export default DashboardLayout

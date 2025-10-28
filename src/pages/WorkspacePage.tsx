import React, { useEffect, useState } from 'react'
import { Card, Typography, Button, Empty, Modal, Form, Input, Select, ColorPicker, message, Row, Col, Image, Divider } from 'antd'
import { PlusOutlined, StarOutlined, StarFilled, EditOutlined, DeleteOutlined, ShareAltOutlined, DownloadOutlined, CalendarOutlined, AppstoreOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { RootState, AppDispatch } from '../store'
import { fetchBoards, createBoard, updateBoard, deleteBoard, toggleStarBoard } from '../store/slices/boardsSlice'
import { Board, CreateBoardRequest, UpdateBoardRequest } from '../utils/Types'
import { defaultBackdrops, defaultColors } from '../utils/helper'
import { useResponsive } from '../hooks/useResponsive'

const { Title, Text } = Typography
const { TextArea } = Input

const WorkspacePage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>()
    const location = useLocation()
    const navigate = useNavigate()
    const { boards, isLoading } = useSelector((state: RootState) => state.boards)
    const { user } = useSelector((state: RootState) => state.auth)
    const { isMobile, isTablet, isDesktop } = useResponsive()

    const [createModalVisible, setCreateModalVisible] = useState(false)
    const [editModalVisible, setEditModalVisible] = useState(false)
    const [deleteModalVisible, setDeleteModalVisible] = useState(false)
    const [selectedBoard, setSelectedBoard] = useState<Board | null>(null)
    const [selectedBackdrop, setSelectedBackdrop] = useState<string>('')
    const [selectedColor, setSelectedColor] = useState<string>('')
    const [selectedBackground, setSelectedBackground] = useState<string>('')
    const [createForm] = Form.useForm()
    const [editForm] = Form.useForm()

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchBoards(user.id))
        }
    }, [dispatch, user?.id])

    // Filter boards based on current route
    const getFilteredBoards = () => {
        switch (location.pathname) {
            case '/dashboard/starred':
                return boards.filter(board => board.is_starred)
            case '/dashboard/closed':
                return boards.filter(board => !board.is_starred) // Assuming closed means not starred
            default:
                return boards
        }
    }

    const getPageTitle = () => {
        switch (location.pathname) {
            case '/dashboard/starred':
                return 'Starred Boards'
            case '/dashboard/closed':
                return 'Closed Boards'
            default:
                return 'Workspace'
        }
    }

    const filteredBoards = getFilteredBoards()

    const handleCreateBoard = async (values: any) => {
        try {
            const boardData: CreateBoardRequest = {
                title: values.title,
                description: values.description,
                backdrop: values.backdrop || defaultBackdrops[0],
                is_starred: false
            }
            await dispatch(createBoard(boardData)).unwrap()
            message.success('Tạo board thành công!')
            setCreateModalVisible(false)
            createForm.resetFields()
            setSelectedBackdrop('')
            setSelectedColor('')
            setSelectedBackground('')
        } catch (error: any) {
            message.error(error || 'Tạo board thất bại!')
        }
    }

    const handleEditBoard = async (values: any) => {
        if (!selectedBoard) return

        try {
            const boardData: UpdateBoardRequest = {
                id: selectedBoard.id,
                title: values.title,
                description: values.description,
                backdrop: values.backdrop,
                is_starred: values.is_starred
            }
            await dispatch(updateBoard(boardData)).unwrap()
            message.success('Cập nhật board thành công!')
            setEditModalVisible(false)
            setSelectedBoard(null)
            editForm.resetFields()
            setSelectedBackdrop('')
            setSelectedColor('')
        } catch (error: any) {
            message.error(error || 'Cập nhật board thất bại!')
        }
    }

    const handleDeleteBoard = async () => {
        if (!selectedBoard) return

        try {
            await dispatch(deleteBoard(selectedBoard.id)).unwrap()
            message.success('Xóa board thành công!')
            setDeleteModalVisible(false)
            setSelectedBoard(null)
        } catch (error: any) {
            message.error(error || 'Xóa board thất bại!')
        }
    }

    const handleToggleStar = async (board: Board) => {
        try {
            await dispatch(toggleStarBoard({ id: board.id, isStarred: !board.is_starred })).unwrap()
            message.success(board.is_starred ? 'Đã bỏ khỏi danh sách yêu thích' : 'Đã thêm vào danh sách yêu thích')
        } catch (error: any) {
            message.error(error || 'Cập nhật thất bại!')
        }
    }

    const openEditModal = (board: Board) => {
        setSelectedBoard(board)
        editForm.setFieldsValue({
            title: board.title,
            description: board.description,
            backdrop: board.backdrop,
            is_starred: board.is_starred
        })

        // Check if backdrop is a background image or color
        const isBackgroundImage = defaultBackdrops.includes(board.backdrop)
        const isColor = defaultColors.includes(board.backdrop)

        if (isBackgroundImage) {
            setSelectedBackdrop(board.backdrop)
            setSelectedColor('')
        } else if (isColor) {
            setSelectedColor(board.backdrop)
            setSelectedBackdrop('')
        } else {
            setSelectedBackdrop('')
            setSelectedColor('')
        }

        setEditModalVisible(true)
    }

    const openDeleteModal = (board: Board) => {
        setSelectedBoard(board)
        setDeleteModalVisible(true)
    }

    return (
        <div style={{
            padding: isMobile ? '12px' : '24px'
        }}>
            {/* Header Section */}
            <div style={{
                borderBottom: '1px solid #dee2e6',
                paddingBottom: '16px',
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: isMobile ? 'wrap' : 'nowrap',
                gap: isMobile ? '12px' : '0'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isMobile ? '6px' : '8px'
                }}>
                    <AppstoreOutlined style={{
                        fontSize: isMobile ? '24px' : '32px',
                        color: '#212529'
                    }} />
                    <Title level={1} style={{
                        margin: 0,
                        color: '#212529',
                        fontSize: isMobile ? '24px' : '38px',
                        whiteSpace: 'nowrap'
                    }}>
                        {getPageTitle()}
                    </Title>
                </div>

                <div style={{
                    display: 'flex',
                    gap: isMobile ? '4px' : '8px',
                    flexWrap: isMobile ? 'wrap' : 'nowrap'
                }}>
                    <Button
                        style={{
                            border: '1px solid #6c757d',
                            color: '#6c757d',
                            borderRadius: '4px',
                            height: isMobile ? '28px' : '34px',
                            fontSize: isMobile ? '12px' : '14px',
                            padding: isMobile ? '0 8px' : '0 12px'
                        }}
                        icon={<ShareAltOutlined />}
                    >
                        {!isMobile && 'Share'}
                    </Button>
                    <Button
                        style={{
                            border: '1px solid #6c757d',
                            color: '#6c757d',
                            borderRadius: '4px',
                            height: isMobile ? '28px' : '34px',
                            fontSize: isMobile ? '12px' : '14px',
                            padding: isMobile ? '0 8px' : '0 12px'
                        }}
                        icon={<DownloadOutlined />}
                    >
                        {!isMobile && 'Export'}
                    </Button>
                    <Button
                        style={{
                            border: '1px solid #6c757d',
                            color: '#6c757d',
                            borderRadius: '4px',
                            height: isMobile ? '28px' : '34px',
                            fontSize: isMobile ? '12px' : '14px',
                            padding: isMobile ? '0 8px' : '0 12px'
                        }}
                        icon={<CalendarOutlined />}
                    >
                        {!isMobile && 'This week'}
                    </Button>
                </div>
            </div>

            {/* Boards Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile
                    ? 'repeat(auto-fill, minmax(150px, 1fr))'
                    : 'repeat(auto-fill, minmax(270px, 1fr))',
                gap: isMobile ? '8px' : '12px'
            }}>
                {filteredBoards.map((board) => (
                    <div
                        key={board.id}
                        style={{
                            position: 'relative',
                            width: isMobile ? '100%' : '270px',
                            height: isMobile ? '100px' : '130px',
                            borderRadius: '5px',
                            backgroundImage: defaultBackdrops.includes(board.backdrop) ? `url(${board.backdrop})` : 'none',
                            backgroundColor: defaultColors.includes(board.backdrop) ? board.backdrop : 'transparent',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            cursor: 'pointer',
                            overflow: 'hidden'
                        }}
                        onClick={() => navigate(`/dashboard/boards/${board.id}`)}
                        onMouseEnter={(e) => {
                            const overlay = e.currentTarget.querySelector('.board-overlay') as HTMLElement
                            const actions = e.currentTarget.querySelector('.board-actions') as HTMLElement
                            const deleteBtn = e.currentTarget.querySelector('.delete-button') as HTMLElement
                            if (overlay) overlay.style.opacity = '0.8'
                            if (actions) actions.style.opacity = '1'
                            if (deleteBtn) deleteBtn.style.opacity = '1'
                        }}
                        onMouseLeave={(e) => {
                            const overlay = e.currentTarget.querySelector('.board-overlay') as HTMLElement
                            const actions = e.currentTarget.querySelector('.board-actions') as HTMLElement
                            const deleteBtn = e.currentTarget.querySelector('.delete-button') as HTMLElement
                            if (overlay) overlay.style.opacity = '0.224'
                            if (actions) actions.style.opacity = '0'
                            if (deleteBtn) deleteBtn.style.opacity = '0'
                        }}
                    >
                        {/* Overlay */}
                        <div
                            className="board-overlay"
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundColor: '#545454',
                                opacity: '0.224',
                                transition: 'opacity 0.2s ease'
                            }}
                        />

                        {/* Board Title */}
                        <div style={{
                            position: 'absolute',
                            top: '15px',
                            left: '15px',
                            color: 'white',
                            fontSize: '24px',
                            fontWeight: 'bold',
                            textShadow: '4px 4px 6px rgba(47, 47, 47, 0.6)',
                            zIndex: 2
                        }}>
                            {board.title}
                        </div>

                        {/* Hover Actions */}
                        <div
                            className="board-actions"
                            style={{
                                position: 'absolute',
                                bottom: '15px',
                                left: '15px',
                                right: '15px',
                                opacity: '0',
                                transition: 'opacity 0.2s ease',
                                zIndex: 3
                            }}
                        >
                            <div style={{
                                backgroundColor: '#2c3e5d',
                                borderRadius: '3px',
                                padding: '8px 12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                cursor: 'pointer'
                            }}
                                onClick={() => openEditModal(board)}>
                                <EditOutlined style={{ color: 'white', fontSize: '16px' }} />
                                <span style={{ color: 'white', fontSize: '14px' }}>Edit this board</span>
                            </div>
                        </div>

                        {/* Star Button */}
                        <Button
                            type="text"
                            icon={board.is_starred ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                            onClick={(e) => {
                                e.stopPropagation()
                                handleToggleStar(board)
                            }}
                            style={{
                                position: 'absolute',
                                top: '15px',
                                right: '15px',
                                zIndex: 3,
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                border: 'none',
                                color: 'white'
                            }}
                        />

                        {/* Delete Button (only on hover) */}
                        <div
                            className="delete-button"
                            style={{
                                position: 'absolute',
                                top: '15px',
                                right: '50px',
                                zIndex: 3,
                                opacity: '0',
                                transition: 'opacity 0.2s ease'
                            }}
                        >
                            <Button
                                type="text"
                                icon={<DeleteOutlined />}
                                onClick={(e) => {
                                    e.stopPropagation()
                                    openDeleteModal(board)
                                }}
                                style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                    border: 'none',
                                    color: 'white'
                                }}
                            />
                        </div>
                    </div>
                ))}

                {/* Create New Board Card */}
                <div
                    style={{
                        width: '270px',
                        height: '130px',
                        backgroundColor: '#f1f3f4',
                        borderRadius: '5px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        border: '1px solid #e0e0e0'
                    }}
                    onClick={() => {
                        setCreateModalVisible(true)
                        setSelectedBackdrop(defaultBackdrops[0])
                        setSelectedColor('')
                        createForm.setFieldValue('backdrop', defaultBackdrops[0])
                    }}
                >
                    <Button
                        style={{
                            border: '1px solid #6c757d',
                            color: '#6c757d',
                            borderRadius: '6px',
                            height: '38px',
                            backgroundColor: 'transparent'
                        }}
                        icon={<PlusOutlined />}
                    >
                        Create new board
                    </Button>
                </div>

                {filteredBoards.length === 0 && (
                    <Empty
                        description="Chưa có board nào"
                        style={{ gridColumn: '1 / -1', margin: '40px 0' }}
                    />
                )}
            </div>

            {/* Create Board Modal */}
            <Modal
                open={createModalVisible}
                onCancel={() => {
                    setCreateModalVisible(false)
                    createForm.resetFields()
                    setSelectedBackdrop('')
                    setSelectedColor('')
                }}
                footer={null}
                width={498}
                style={{ borderRadius: '8px' }}
                styles={{
                    body: { padding: 0 },
                    header: { display: 'none' }
                }}
            >
                <div style={{
                    background: 'white',
                    borderRadius: '8px',
                    border: '1px solid rgba(0,0,0,0.176)'
                }}>
                    {/* Header */}
                    <div style={{
                        borderBottom: '1px solid #dee2e6',
                        padding: '16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <Title level={1} style={{ margin: 0, color: '#212529', fontSize: '30px' }}>
                            Create board
                        </Title>
                        <Button
                            type="text"
                            icon={<DeleteOutlined />}
                            onClick={() => {
                                setCreateModalVisible(false)
                                createForm.resetFields()
                                setSelectedBackdrop('')
                                setSelectedColor('')
                                setSelectedBackground('')
                            }}
                            style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        />
                    </div>

                    {/* Content */}
                    <div style={{ padding: '16px' }}>
                        <Form
                            form={createForm}
                            layout="vertical"
                            onFinish={handleCreateBoard}
                        >
                            {/* Background Section */}
                            <div style={{ marginBottom: '16px' }}>
                                <Title level={2} style={{ margin: '0 0 16px 0', color: '#212529', fontSize: '24px' }}>
                                    Background
                                </Title>

                                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                                    {defaultBackdrops.map((backdrop, index) => {
                                        const isSelected = selectedBackdrop === backdrop;
                                        return (
                                            <div
                                                key={index}
                                                style={{
                                                    width: '108.5px',
                                                    height: '60px',
                                                    backgroundImage: `url(${backdrop})`,
                                                    backgroundSize: 'cover',
                                                    backgroundPosition: 'center',
                                                    borderRadius: '5px',
                                                    cursor: 'pointer',
                                                    border: isSelected ? '2px solid #0d6efd' : '2px solid transparent',
                                                    position: 'relative'
                                                }}
                                                onClick={() => {
                                                    setSelectedBackdrop(backdrop);
                                                    setSelectedColor(''); // Clear color when selecting background
                                                    createForm.setFieldValue('backdrop', backdrop);
                                                }}
                                            >
                                                {isSelected && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        color: 'white',
                                                        fontSize: '16px',
                                                        backgroundColor: 'rgba(0,0,0,0.5)',
                                                        borderRadius: '50%',
                                                        width: '24px',
                                                        height: '24px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        ✓
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div style={{
                                    height: '1px',
                                    backgroundColor: '#212529',
                                    marginBottom: '16px'
                                }} />
                            </div>

                            {/* Color Section */}
                            <div style={{ marginBottom: '16px' }}>
                                <Title level={2} style={{ margin: '0 0 16px 0', color: '#212529', fontSize: '24px' }}>
                                    Color
                                </Title>

                                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                                    {defaultColors.map((color, index) => {
                                        const isSelected = selectedColor === color;
                                        return (
                                            <div
                                                key={index}
                                                style={{
                                                    width: '69.66px',
                                                    height: '40px',
                                                    background: color,
                                                    borderRadius: '5px',
                                                    cursor: 'pointer',
                                                    border: isSelected ? '2px solid #0d6efd' : '2px solid transparent',
                                                    position: 'relative'
                                                }}
                                                onClick={() => {
                                                    setSelectedColor(color);
                                                    setSelectedBackdrop(''); // Clear background when selecting color
                                                    createForm.setFieldValue('backdrop', color);
                                                }}
                                            >
                                                {isSelected && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        color: 'white',
                                                        fontSize: '16px',
                                                        backgroundColor: 'rgba(0,0,0,0.5)',
                                                        borderRadius: '50%',
                                                        width: '20px',
                                                        height: '20px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        ✓
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div style={{
                                    height: '1px',
                                    backgroundColor: '#212529',
                                    marginBottom: '16px'
                                }} />
                            </div>

                            {/* Preview Section */}
                            <div style={{ marginBottom: '16px' }}>
                                <Title level={2} style={{ margin: '0 0 16px 0', color: '#212529', fontSize: '24px' }}>
                                    Preview
                                </Title>
                                <div style={{
                                    width: '200px',
                                    height: '100px',
                                    backgroundImage: selectedBackdrop ? `url(${selectedBackdrop})` : 'none',
                                    backgroundColor: selectedColor || '#f8f9fa',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    borderRadius: '5px',
                                    border: '1px solid #dee2e6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: (selectedBackdrop || selectedColor) ? 'white' : 'black',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    textShadow: (selectedBackdrop || selectedColor) ? '1px 1px 2px rgba(0,0,0,0.7)' : 'none'
                                }}>
                                    Board Preview
                                </div>
                            </div>

                            {/* Board Title Section */}
                            <div>
                                <div style={{ marginBottom: '16px' }}>
                                    <span style={{ color: '#212529', fontSize: '24px', marginRight: '4px' }}>Board title</span>
                                    <span style={{ color: '#dc3545', fontSize: '24px' }}>*</span>
                                </div>

                                <Form.Item
                                    name="title"
                                    rules={[{ required: true, message: 'Please provide a valid board title.' }]}
                                >
                                    <Input
                                        placeholder="E.g. Shopping list for birthday..."
                                        style={{
                                            height: '56px',
                                            borderRadius: '6px',
                                            border: '1px solid #dee2e6',
                                            fontSize: '16px'
                                        }}
                                    />
                                </Form.Item>

                                {/* Hidden backdrop field */}
                                <Form.Item name="backdrop" style={{ display: 'none' }}>
                                    <Input />
                                </Form.Item>
                            </div>
                        </Form>
                    </div>

                    {/* Footer */}
                    <div style={{
                        borderTop: '1px solid #dee2e6',
                        padding: '17px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '8px'
                    }}>
                        <Button
                            onClick={() => {
                                setCreateModalVisible(false)
                                createForm.resetFields()
                                setSelectedBackdrop('')
                                setSelectedColor('')
                                setSelectedBackground('')
                            }}
                            style={{
                                height: '38px',
                                borderRadius: '6px',
                                border: '1px solid #dc3545',
                                color: '#dc3545',
                                backgroundColor: 'transparent',
                                padding: '0 13px'
                            }}
                        >
                            Close
                        </Button>
                        <Button
                            type="primary"
                            onClick={() => createForm.submit()}
                            loading={isLoading}
                            style={{
                                height: '38px',
                                borderRadius: '6px',
                                border: '1px solid #0d6efd',
                                color: '#0d6efd',
                                backgroundColor: 'transparent',
                                padding: '0 13px'
                            }}
                        >
                            Create
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Edit Board Modal */}
            <Modal
                open={editModalVisible}
                onCancel={() => {
                    setEditModalVisible(false)
                    setSelectedBoard(null)
                    editForm.resetFields()
                    setSelectedBackdrop('')
                    setSelectedColor('')
                }}
                footer={null}
                width={498}
                style={{ borderRadius: '8px' }}
                styles={{
                    body: { padding: 0 },
                    header: { display: 'none' }
                }}
            >
                <div style={{
                    background: 'white',
                    borderRadius: '8px',
                    border: '1px solid rgba(0,0,0,0.176)'
                }}>
                    {/* Header */}
                    <div style={{
                        borderBottom: '1px solid #dee2e6',
                        padding: '16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <Title level={1} style={{ margin: 0, color: '#212529', fontSize: '30px' }}>
                            Edit board
                        </Title>
                        <Button
                            type="text"
                            icon={<DeleteOutlined />}
                            onClick={() => {
                                setEditModalVisible(false)
                                setSelectedBoard(null)
                                editForm.resetFields()
                                setSelectedBackdrop('')
                                setSelectedColor('')
                            }}
                            style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        />
                    </div>

                    {/* Content */}
                    <div style={{ padding: '16px' }}>
                        <Form
                            form={editForm}
                            layout="vertical"
                            onFinish={handleEditBoard}
                        >
                            {/* Background Section */}
                            <div style={{ marginBottom: '16px' }}>
                                <Title level={2} style={{ margin: '0 0 16px 0', color: '#212529', fontSize: '24px' }}>
                                    Background
                                </Title>

                                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                                    {defaultBackdrops.map((backdrop, index) => {
                                        const isSelected = selectedBackdrop === backdrop;
                                        return (
                                            <div
                                                key={index}
                                                style={{
                                                    width: '108.5px',
                                                    height: '60px',
                                                    backgroundImage: `url(${backdrop})`,
                                                    backgroundSize: 'cover',
                                                    backgroundPosition: 'center',
                                                    borderRadius: '5px',
                                                    cursor: 'pointer',
                                                    border: isSelected ? '2px solid #0d6efd' : '2px solid transparent',
                                                    position: 'relative'
                                                }}
                                                onClick={() => {
                                                    setSelectedBackdrop(backdrop);
                                                    setSelectedColor(''); // Clear color when selecting background
                                                    editForm.setFieldValue('backdrop', backdrop);
                                                }}
                                            >
                                                {isSelected && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        color: 'white',
                                                        fontSize: '16px',
                                                        backgroundColor: 'rgba(0,0,0,0.5)',
                                                        borderRadius: '50%',
                                                        width: '24px',
                                                        height: '24px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        ✓
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div style={{
                                    height: '1px',
                                    backgroundColor: '#212529',
                                    marginBottom: '16px'
                                }} />
                            </div>

                            {/* Color Section */}
                            <div style={{ marginBottom: '16px' }}>
                                <Title level={2} style={{ margin: '0 0 16px 0', color: '#212529', fontSize: '24px' }}>
                                    Color
                                </Title>

                                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                                    {defaultColors.map((color, index) => {
                                        const isSelected = selectedColor === color;
                                        return (
                                            <div
                                                key={index}
                                                style={{
                                                    width: '69.66px',
                                                    height: '40px',
                                                    background: color,
                                                    borderRadius: '5px',
                                                    cursor: 'pointer',
                                                    border: isSelected ? '2px solid #0d6efd' : '2px solid transparent',
                                                    position: 'relative'
                                                }}
                                                onClick={() => {
                                                    setSelectedColor(color);
                                                    setSelectedBackdrop(''); // Clear background when selecting color
                                                    editForm.setFieldValue('backdrop', color);
                                                }}
                                            >
                                                {isSelected && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        color: 'white',
                                                        fontSize: '16px',
                                                        backgroundColor: 'rgba(0,0,0,0.5)',
                                                        borderRadius: '50%',
                                                        width: '20px',
                                                        height: '20px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        ✓
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div style={{
                                    height: '1px',
                                    backgroundColor: '#212529',
                                    marginBottom: '16px'
                                }} />
                            </div>

                            {/* Preview Section */}
                            <div style={{ marginBottom: '16px' }}>
                                <Title level={2} style={{ margin: '0 0 16px 0', color: '#212529', fontSize: '24px' }}>
                                    Preview
                                </Title>
                                <div style={{
                                    width: '200px',
                                    height: '100px',
                                    backgroundImage: selectedBackdrop ? `url(${selectedBackdrop})` : 'none',
                                    backgroundColor: selectedColor || '#f8f9fa',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    borderRadius: '5px',
                                    border: '1px solid #dee2e6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: (selectedBackdrop || selectedColor) ? 'white' : 'black',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    textShadow: (selectedBackdrop || selectedColor) ? '1px 1px 2px rgba(0,0,0,0.7)' : 'none'
                                }}>
                                    Board Preview
                                </div>
                            </div>

                            {/* Board Title Section */}
                            <div>
                                <div style={{ marginBottom: '16px' }}>
                                    <span style={{ color: '#212529', fontSize: '24px', marginRight: '4px' }}>Board title</span>
                                    <span style={{ color: '#dc3545', fontSize: '24px' }}>*</span>
                                </div>

                                <Form.Item
                                    name="title"
                                    rules={[{ required: true, message: 'Please provide a valid board title.' }]}
                                >
                                    <Input
                                        placeholder="E.g. Shopping list for birthday..."
                                        style={{
                                            height: '56px',
                                            borderRadius: '6px',
                                            border: '1px solid #dee2e6',
                                            fontSize: '16px'
                                        }}
                                    />
                                </Form.Item>

                                {/* Hidden backdrop field */}
                                <Form.Item name="backdrop" style={{ display: 'none' }}>
                                    <Input />
                                </Form.Item>
                            </div>
                        </Form>
                    </div>

                    {/* Footer */}
                    <div style={{
                        borderTop: '1px solid #dee2e6',
                        padding: '17px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '8px'
                    }}>
                        <Button
                            onClick={() => {
                                setEditModalVisible(false)
                                setSelectedBoard(null)
                                editForm.resetFields()
                                setSelectedBackdrop('')
                                setSelectedColor('')
                            }}
                            style={{
                                height: '38px',
                                borderRadius: '6px',
                                border: '1px solid #dc3545',
                                color: '#dc3545',
                                backgroundColor: 'transparent',
                                padding: '0 13px'
                            }}
                        >
                            Close
                        </Button>
                        <Button
                            type="primary"
                            onClick={() => editForm.submit()}
                            loading={isLoading}
                            style={{
                                height: '38px',
                                borderRadius: '6px',
                                border: '1px solid #0d6efd',
                                color: '#0d6efd',
                                backgroundColor: 'transparent',
                                padding: '0 13px'
                            }}
                        >
                            Update
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Delete Board Modal */}
            <Modal
                open={deleteModalVisible}
                onCancel={() => {
                    setDeleteModalVisible(false)
                    setSelectedBoard(null)
                }}
                footer={null}
                width={512}
                style={{
                    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    top: '50%',
                    transform: 'translateY(-50%)'
                }}
                styles={{
                    body: {
                        padding: '40px 0 0 0',
                        textAlign: 'center'
                    },
                    mask: {
                        background: 'rgba(0, 0, 0, 0.45)'
                    }
                }}
                title={null}
            >
                <div style={{
                    background: '#ffffff',
                    borderRadius: '5px',
                    padding: '0',
                    textAlign: 'center'
                }}>
                    {/* Warning Icon */}
                    <div style={{
                        width: '88px',
                        height: '88px',
                        borderRadius: '44px',
                        border: '4px solid #f8bb86',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 40px auto',
                        background: '#ffffff'
                    }}>
                        <span style={{
                            fontSize: '80px',
                            color: '#f8bb86',
                            fontWeight: 'bold',
                            lineHeight: '1'
                        }}>
                            !
                        </span>
                    </div>

                    {/* Title */}
                    <div style={{
                        fontSize: '24px',
                        fontWeight: 'bold',
                        color: '#545454',
                        marginBottom: '20px',
                        lineHeight: '1.2'
                    }}>
                        Are you sure?
                    </div>

                    {/* Description */}
                    <div style={{
                        fontSize: '16px',
                        color: '#545454',
                        marginBottom: '40px',
                        lineHeight: '1.4'
                    }}>
                        You won't be able to revert this!
                    </div>

                    {/* Buttons */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '12px',
                        padding: '0 40px 40px 40px'
                    }}>
                        <Button
                            onClick={() => {
                                setDeleteModalVisible(false)
                                setSelectedBoard(null)
                            }}
                            style={{
                                background: '#dd4b39',
                                border: 'none',
                                borderRadius: '4px',
                                color: '#ffffff',
                                fontSize: '16px',
                                fontWeight: '500',
                                height: '40px',
                                padding: '0 24px',
                                minWidth: '90px'
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDeleteBoard}
                            style={{
                                background: '#3085d6',
                                border: 'none',
                                borderRadius: '4px',
                                color: '#ffffff',
                                fontSize: '16px',
                                fontWeight: '500',
                                height: '40px',
                                padding: '0 24px',
                                minWidth: '140px'
                            }}
                        >
                            Yes, close it!
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}

export default WorkspacePage

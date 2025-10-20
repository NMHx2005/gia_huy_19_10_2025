import React, { useEffect, useState } from 'react'
import { Typography, Card, Button, Modal, Form, Input, Select, DatePicker, message, Row, Col, Tag as AntTag, Checkbox, Empty, Space, Dropdown, Menu } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, FilterOutlined, SearchOutlined, MoreOutlined, FileTextOutlined, CheckOutlined, StarOutlined, TableOutlined, CloseOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { fetchBoards } from '../store/slices/boardsSlice'
import { fetchLists, createList, updateList, deleteList } from '../store/slices/listsSlice'
import { fetchTasks, createTask, updateTask, deleteTask, toggleTaskStatus } from '../store/slices/tasksSlice'
import { fetchTags, createTag, updateTag, deleteTag } from '../store/slices/tagsSlice'
import { Board, List, Task, Tag, CreateListRequest, CreateTaskRequest, CreateTagRequest, TaskFilter } from '../utils/Types'
import { formatDate, isOverdue, isUpcoming } from '../utils/helper'
import dayjs from 'dayjs'
import { useResponsive } from '../hooks/useResponsive'

const { Title, Text } = Typography
const { TextArea } = Input

const BoardDetailPage: React.FC = () => {
    const { boardId } = useParams<{ boardId: string }>()
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()
    const { isMobile } = useResponsive()

    const { boards } = useSelector((state: RootState) => state.boards)
    const { lists, isLoading: listsLoading } = useSelector((state: RootState) => state.lists)
    const { tasks, isLoading: tasksLoading } = useSelector((state: RootState) => state.tasks)
    const { tags, isLoading: tagsLoading } = useSelector((state: RootState) => state.tags)

    const [currentBoard, setCurrentBoard] = useState<Board | null>(null)
    const [createListModalVisible, setCreateListModalVisible] = useState(false)
    const [editListModalVisible, setEditListModalVisible] = useState(false)
    const [deleteListModalVisible, setDeleteListModalVisible] = useState(false)
    const [createTaskModalVisible, setCreateTaskModalVisible] = useState(false)
    const [editTaskModalVisible, setEditTaskModalVisible] = useState(false)
    const [deleteTaskModalVisible, setDeleteTaskModalVisible] = useState(false)
    const [filterModalVisible, setFilterModalVisible] = useState(false)
    const [selectedList, setSelectedList] = useState<List | null>(null)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [taskFilter, setTaskFilter] = useState<TaskFilter>({})
    const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
    const [selectedTags, setSelectedTags] = useState<string[]>([])

    const [createListForm] = Form.useForm()
    const [editListForm] = Form.useForm()
    const [createTaskForm] = Form.useForm()
    const [editTaskForm] = Form.useForm()
    const [filterForm] = Form.useForm()

    useEffect(() => {
        if (boardId) {
            const board = boards.find(b => b.id === parseInt(boardId))
            if (board) {
                setCurrentBoard(board)
                dispatch(fetchLists(parseInt(boardId)))
                dispatch(fetchTasks(parseInt(boardId)))
                dispatch(fetchTags())
            }
        }
    }, [boardId, boards, dispatch])

    useEffect(() => {
        // Apply filters to tasks
        let filtered = [...tasks]

        if (taskFilter.status) {
            filtered = filtered.filter(task => task.status === taskFilter.status)
        }

        if (taskFilter.dueDate === 'overdue') {
            filtered = filtered.filter(task => task.due_date && isOverdue(task.due_date))
        } else if (taskFilter.dueDate === 'upcoming') {
            filtered = filtered.filter(task => task.due_date && isUpcoming(task.due_date))
        }

        if (taskFilter.search) {
            filtered = filtered.filter(task =>
                task.title.toLowerCase().includes(taskFilter.search!.toLowerCase()) ||
                task.description.toLowerCase().includes(taskFilter.search!.toLowerCase())
            )
        }

        setFilteredTasks(filtered)
    }, [tasks, taskFilter])

    const handleCreateList = async (values: any) => {
        if (!boardId) return

        try {
            const listData: CreateListRequest = {
                board_id: parseInt(boardId),
                title: values.title
            }
            await dispatch(createList(listData)).unwrap()
            message.success('Tạo danh sách thành công!')
            setCreateListModalVisible(false)
            createListForm.resetFields()
        } catch (error: any) {
            message.error(error || 'Tạo danh sách thất bại!')
        }
    }

    const handleEditList = async (values: any) => {
        if (!selectedList) return

        try {
            await dispatch(updateList({ id: selectedList.id, title: values.title })).unwrap()
            message.success('Cập nhật danh sách thành công!')
            setEditListModalVisible(false)
            setSelectedList(null)
            editListForm.resetFields()
        } catch (error: any) {
            message.error(error || 'Cập nhật danh sách thất bại!')
        }
    }

    const handleDeleteList = async () => {
        if (!selectedList) return

        try {
            await dispatch(deleteList(selectedList.id)).unwrap()
            message.success('Xóa danh sách thành công!')
            setDeleteListModalVisible(false)
            setSelectedList(null)
        } catch (error: any) {
            message.error(error || 'Xóa danh sách thất bại!')
        }
    }

    const handleCreateTask = async (values: any) => {
        if (!selectedList) return

        try {
            const taskData: CreateTaskRequest = {
                list_id: selectedList.id,
                title: values.title,
                description: values.description,
                due_date: values.due_date ? values.due_date.format('YYYY-MM-DDTHH:mm:ssZ') : undefined,
                status: 'pending'
            }
            const newTask = await dispatch(createTask(taskData)).unwrap()

            // Create tags for the new task
            if (selectedTags.length > 0) {
                for (const tagContent of selectedTags) {
                    const existingTag = tags.find(t => t.content === tagContent)
                    if (existingTag) {
                        // Tạo tag mới cho task này dựa trên tag có sẵn
                        await dispatch(createTag({
                            content: existingTag.content,
                            color: existingTag.color,
                            task_id: newTask.id
                        }))
                    } else {
                        // Tạo tag hoàn toàn mới
                        const colors = ['#ff5630', '#ffab00', '#36b37e', '#0052cc', '#6554c0', '#ff8b00']
                        const randomColor = colors[Math.floor(Math.random() * colors.length)]
                        await dispatch(createTag({
                            content: tagContent,
                            color: randomColor,
                            task_id: newTask.id
                        }))
                    }
                }
            }

            message.success('Tạo task thành công!')
            setCreateTaskModalVisible(false)
            setSelectedList(null)
            setSelectedTags([])
            createTaskForm.resetFields()
        } catch (error: any) {
            message.error(error || 'Tạo task thất bại!')
        }
    }

    const handleEditTask = async (values: any) => {
        if (!selectedTask) return

        try {
            await dispatch(updateTask({
                id: selectedTask.id,
                title: values.title,
                description: values.description,
                due_date: values.due_date ? values.due_date.format('YYYY-MM-DDTHH:mm:ssZ') : undefined,
                list_id: values.list_id
            })).unwrap()
            message.success('Cập nhật task thành công!')
            setEditTaskModalVisible(false)
            setSelectedTask(null)
            editTaskForm.resetFields()
        } catch (error: any) {
            message.error(error || 'Cập nhật task thất bại!')
        }
    }

    const handleDeleteTask = async () => {
        if (!selectedTask) return

        try {
            await dispatch(deleteTask(selectedTask.id)).unwrap()
            message.success('Xóa task thành công!')
            setDeleteTaskModalVisible(false)
            setSelectedTask(null)
        } catch (error: any) {
            message.error(error || 'Xóa task thất bại!')
        }
    }

    const handleToggleTaskStatus = async (task: Task) => {
        try {
            await dispatch(toggleTaskStatus({
                id: task.id,
                status: task.status === 'pending' ? 'complete' : 'pending'
            })).unwrap()
        } catch (error: any) {
            message.error(error || 'Cập nhật trạng thái thất bại!')
        }
    }

    const handleApplyFilter = (values: any) => {
        // Get selected checkboxes for status
        const statusCheckboxes = document.querySelectorAll('input[name="status"]:checked') as NodeListOf<HTMLInputElement>
        const selectedStatus = Array.from(statusCheckboxes).map(cb => cb.value) as ('pending' | 'complete')[]

        // Get selected radio for due date
        const dueDateRadio = document.querySelector('input[name="dueDate"]:checked') as HTMLInputElement
        const selectedDueDate = dueDateRadio ? dueDateRadio.value as 'overdue' | 'upcoming' | 'none' : undefined

        // Get selected checkboxes for labels
        const labelCheckboxes = document.querySelectorAll('input[name="labels"]:checked') as NodeListOf<HTMLInputElement>
        const selectedLabels = Array.from(labelCheckboxes).map(cb => cb.value)

        setTaskFilter({
            status: selectedStatus.length > 0 ? selectedStatus : undefined,
            dueDate: selectedDueDate,
            search: values.search,
            labels: selectedLabels.length > 0 ? selectedLabels : undefined
        })
        setFilterModalVisible(false)
    }

    const getTasksForList = (listId: number) => {
        return filteredTasks.filter(task => task.list_id === listId)
    }

    const getTaskTags = (taskId: number) => {
        return tags.filter(tag => tag.task_id === taskId)
    }

    if (!currentBoard) {
        return <Empty description="Không tìm thấy board" />
    }

    return (
        <div style={{
            background: '#f1f3f5',
            minHeight: '100vh',
            padding: isMobile ? '12px' : '24px',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}>
            {/* Header with Background Blur */}
            <div style={{
                height: isMobile ? '48px' : '56px',
                background: 'rgba(241, 243, 245, 0.8)',
                backdropFilter: 'blur(4px)',
                borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                display: 'flex',
                alignItems: 'center',
                padding: isMobile ? '0 8px' : '0 12px',
                marginBottom: isMobile ? '16px' : '24px',
                borderRadius: '0 0 8px 8px',
                flexWrap: isMobile ? 'wrap' : 'nowrap'
            }}>
                {/* Left Container */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isMobile ? '8px' : '12px',
                    flex: 1,
                    minWidth: isMobile ? '200px' : '295px'
                }}>
                    {/* Board Name Input */}
                    <div style={{
                        position: 'relative',
                        minWidth: isMobile ? '150px' : '295px',
                        flex: 1
                    }}>
                        <Input
                            value={currentBoard.title}
                            style={{
                                border: 'none',
                                background: 'transparent',
                                fontSize: '18px',
                                fontWeight: 600,
                                color: '#172b4d',
                                padding: '5px 10px',
                                height: '32px',
                                borderRadius: '3px',
                                boxShadow: 'none'
                            }}
                            onBlur={(e) => {
                                if (e.target.value !== currentBoard.title) {
                                    // Handle board title update here if needed
                                    console.log('Board title updated:', e.target.value)
                                }
                            }}
                        />
                    </div>

                    {/* Star Button */}
                    <Button
                        type="text"
                        icon={<StarOutlined />}
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '3px',
                            border: 'none',
                            color: '#172b4d',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                        }}
                    />

                    {/* Board Link */}
                    <Button
                        type="text"
                        style={{
                            height: '32px',
                            borderRadius: '3px',
                            background: 'rgba(0, 0, 0, 0.5)',
                            border: 'none',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '0 12px'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)'
                        }}
                    >
                        <div style={{ width: '16px', height: '16px', display: 'flex', alignItems: 'center' }}>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M1.33 3.33H4V8H1.33V3.33Z" fill="white" />
                                <path d="M6 3.33H8.67V6.67H6V3.33Z" fill="white" />
                                <path d="M10.67 3.33H13.33V12.67H10.67V3.33Z" fill="white" />
                            </svg>
                        </div>
                        Board
                    </Button>

                    {/* Table Link */}
                    <Button
                        type="text"
                        style={{
                            height: '32px',
                            borderRadius: '3px',
                            border: 'none',
                            color: '#172b4d',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '0 12px'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                        }}
                    >
                        <TableOutlined style={{ fontSize: '16px' }} />
                        Table
                    </Button>

                    {/* Customize Views Button */}
                    <Button
                        type="text"
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '3px',
                            border: 'none',
                            color: '#172b4d',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                        }}
                    >
                        <div style={{ width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <rect x="2" y="2" width="16" height="16" stroke="#172b4d" strokeWidth="2" fill="none" />
                            </svg>
                        </div>
                    </Button>

                    {/* Close Board Link */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        padding: '7px 0',
                        color: '#172b4d',
                        fontSize: '14px'
                    }}
                        onClick={() => navigate('/dashboard')}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = '0.7'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = '1'
                        }}
                    >
                        <CloseOutlined style={{ fontSize: '16px' }} />
                        Close this board
                    </div>
                </div>

                {/* Right Container - Filter Button */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center'
                }}>
                    <Button
                        type="text"
                        icon={<FilterOutlined />}
                        onClick={() => setFilterModalVisible(true)}
                        style={{
                            height: '32px',
                            borderRadius: '3px',
                            border: 'none',
                            color: '#172b4d',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '0 6px',
                            fontWeight: 500
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                        }}
                    >
                        Filters
                    </Button>
                </div>
            </div>

            {/* Board Container */}
            <div style={{
                display: 'flex',
                gap: isMobile ? '12px' : '24px',
                overflowX: 'auto',
                paddingBottom: isMobile ? '8px' : '16px',
                minHeight: isMobile ? '400px' : '670px'
            }}>
                {/* Lists */}
                {lists.map((list) => (
                    <div
                        key={list.id}
                        style={{
                            minWidth: isMobile ? '200px' : '272px',
                            width: isMobile ? '200px' : '272px',
                            background: '#f1f3f5',
                            borderRadius: '12px',
                            padding: isMobile ? '6px' : '8px',
                            boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25)'
                        }}
                    >
                        {/* List Header */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '8px',
                            padding: '0 4px'
                        }}>
                            <Input
                                value={list.title}
                                style={{
                                    border: 'none',
                                    background: 'transparent',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: '#172b4d',
                                    padding: '8px 12px',
                                    flex: 1,
                                    marginRight: '8px'
                                }}
                                onBlur={(e) => {
                                    if (e.target.value !== list.title) {
                                        setSelectedList(list)
                                        editListForm.setFieldsValue({ title: e.target.value })
                                        editListForm.submit()
                                    }
                                }}
                            />
                            <div style={{ display: 'flex', gap: '4px' }}>
                                <Dropdown
                                    overlay={
                                        <Menu
                                            items={[
                                                {
                                                    key: 'edit',
                                                    label: 'Chỉnh sửa danh sách',
                                                    icon: <EditOutlined />,
                                                    onClick: (e) => {
                                                        e?.domEvent?.stopPropagation?.()
                                                        setSelectedList(list)
                                                        editListForm.setFieldsValue({ title: list.title })
                                                        setEditListModalVisible(true)
                                                    }
                                                },
                                                {
                                                    key: 'delete',
                                                    label: 'Xóa danh sách',
                                                    icon: <DeleteOutlined />,
                                                    danger: true,
                                                    onClick: (e) => {
                                                        e?.domEvent?.stopPropagation?.()
                                                        setSelectedList(list)
                                                        setDeleteListModalVisible(true)
                                                    }
                                                }
                                            ]}
                                        />
                                    }
                                    trigger={['click']}
                                    placement="bottomRight"
                                >
                                    <Button
                                        type="text"
                                        icon={<MoreOutlined />}
                                        style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            color: '#6b778c'
                                        }}
                                        onClick={(e) => {
                                            e.stopPropagation()
                                        }}
                                    />
                                </Dropdown>
                            </div>
                        </div>

                        {/* Tasks Container */}
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            marginBottom: '8px',
                            padding: '0 4px'
                        }}>
                            {getTasksForList(list.id).map((task) => (
                                <div
                                    key={task.id}
                                    style={{
                                        background: '#ffffff',
                                        borderRadius: '8px',
                                        padding: '12px',
                                        boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        position: 'relative'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(9, 30, 66, 0.15)'
                                        // Show the more button when hovering over the card
                                        const moreButton = e.currentTarget.querySelector('button[data-more-button]') as HTMLElement
                                        if (moreButton) {
                                            moreButton.style.opacity = '1'
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25)'
                                        // Hide the more button when leaving the card
                                        const moreButton = e.currentTarget.querySelector('button[data-more-button]') as HTMLElement
                                        if (moreButton) {
                                            moreButton.style.opacity = '0'
                                        }
                                    }}
                                    onClick={() => {
                                        setSelectedTask(task)
                                        editTaskForm.setFieldsValue({
                                            title: task.title,
                                            description: task.description,
                                            due_date: task.due_date ? dayjs(task.due_date) : undefined,
                                            list_id: task.list_id
                                        })
                                        setEditTaskModalVisible(true)
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                                        <div style={{ marginTop: '2px' }}>
                                            <Checkbox
                                                checked={task.status === 'complete'}
                                                onChange={(e) => {
                                                    e.stopPropagation()
                                                    handleToggleTaskStatus(task)
                                                }}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                }}
                                                style={{
                                                    width: '16px',
                                                    height: '16px'
                                                }}
                                            />
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{
                                                fontSize: '14px',
                                                color: task.status === 'complete' ? '#6b778c' : '#172b4d',
                                                textDecoration: task.status === 'complete' ? 'line-through' : 'none',
                                                lineHeight: '20px',
                                                marginBottom: '4px'
                                            }}>
                                                {task.title}
                                            </div>
                                            {task.description && (
                                                <div style={{
                                                    fontSize: '12px',
                                                    color: '#6b778c',
                                                    lineHeight: '16px',
                                                    marginBottom: '4px'
                                                }}>
                                                    {task.description}
                                                </div>
                                            )}
                                            {task.due_date && (
                                                <div style={{ marginBottom: '8px' }}>
                                                    <Text
                                                        style={{
                                                            fontSize: '12px',
                                                            color: isOverdue(task.due_date) ? '#de350b' :
                                                                isUpcoming(task.due_date) ? '#ffab00' : '#6b778c',
                                                            fontWeight: 500
                                                        }}
                                                    >
                                                        {formatDate(task.due_date)}
                                                    </Text>
                                                </div>
                                            )}
                                            {getTaskTags(task.id).length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                    {getTaskTags(task.id).map((tag) => (
                                                        <span
                                                            key={tag.id}
                                                            style={{
                                                                background: tag.color || '#e4e6ea',
                                                                color: '#172b4d',
                                                                fontSize: '11px',
                                                                padding: '2px 6px',
                                                                borderRadius: '3px',
                                                                fontWeight: 500
                                                            }}
                                                        >
                                                            {tag.content}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <Dropdown
                                            overlay={
                                                <Menu
                                                    items={[
                                                        {
                                                            key: 'edit',
                                                            label: 'Chỉnh sửa task',
                                                            icon: <EditOutlined />,
                                                            onClick: (e) => {
                                                                e?.domEvent?.stopPropagation?.()
                                                                setSelectedTask(task)
                                                                editTaskForm.setFieldsValue({
                                                                    title: task.title,
                                                                    description: task.description,
                                                                    due_date: task.due_date ? dayjs(task.due_date) : undefined,
                                                                    list_id: task.list_id
                                                                })
                                                                setEditTaskModalVisible(true)
                                                            }
                                                        },
                                                        {
                                                            key: 'delete',
                                                            label: 'Xóa task',
                                                            icon: <DeleteOutlined />,
                                                            danger: true,
                                                            onClick: (e) => {
                                                                e?.domEvent?.stopPropagation?.()
                                                                setSelectedTask(task)
                                                                setDeleteTaskModalVisible(true)
                                                            }
                                                        }
                                                    ]}
                                                />
                                            }
                                            trigger={['click']}
                                            placement="bottomRight"
                                        >
                                            <Button
                                                type="text"
                                                icon={<MoreOutlined />}
                                                data-more-button
                                                style={{
                                                    position: 'absolute',
                                                    top: '8px',
                                                    right: '8px',
                                                    width: '20px',
                                                    height: '20px',
                                                    padding: 0,
                                                    border: 'none',
                                                    color: '#6b778c',
                                                    opacity: 0,
                                                    transition: 'opacity 0.2s ease',
                                                    background: 'rgba(255, 255, 255, 0.8)',
                                                    borderRadius: '4px'
                                                }}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                }}
                                            />
                                        </Dropdown>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add Task Button */}
                        <div style={{ padding: '0 4px' }}>
                            <Button
                                type="text"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                    setSelectedList(list)
                                    setCreateTaskModalVisible(true)
                                }}
                                style={{
                                    width: '100%',
                                    height: '32px',
                                    border: 'none',
                                    background: 'transparent',
                                    color: '#6b778c',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'flex-start',
                                    gap: '8px'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#e4e6ea'
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'transparent'
                                }}
                            >
                                Add a card
                            </Button>
                        </div>
                    </div>
                ))}

                {/* Add List Button */}
                <div
                    style={{
                        minWidth: '272px',
                        width: '272px',
                        background: '#f1f3f5',
                        borderRadius: '12px',
                        padding: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                    }}
                    onClick={() => setCreateListModalVisible(true)}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#e4e6ea'
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = '#f1f3f5'
                    }}
                >
                    <Button
                        type="text"
                        icon={<PlusOutlined />}
                        style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#172b4d',
                            fontSize: '14px',
                            fontWeight: 500,
                            height: '44px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        Add another list
                    </Button>
                </div>
            </div>

            {/* Create List Modal */}
            <Modal
                title="Tạo danh sách mới"
                open={createListModalVisible}
                onCancel={() => {
                    setCreateListModalVisible(false)
                    createListForm.resetFields()
                }}
                footer={null}
                style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                styles={{
                    header: {
                        borderBottom: '1px solid #e4e6ea',
                        paddingBottom: '16px',
                        marginBottom: '24px'
                    },
                    body: { padding: '0' }
                }}
            >
                <Form form={createListForm} onFinish={handleCreateList}>
                    <Form.Item
                        name="title"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Tiêu đề</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                        style={{ marginBottom: '24px' }}
                    >
                        <Input
                            placeholder="Nhập tiêu đề danh sách"
                            style={{
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                padding: '8px 12px',
                                fontSize: '14px'
                            }}
                        />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button
                            onClick={() => setCreateListModalVisible(false)}
                            style={{
                                marginRight: 8,
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                color: '#6b778c',
                                fontWeight: 500
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={listsLoading}
                            style={{
                                borderRadius: '8px',
                                background: '#0052cc',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Tạo
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Edit List Modal */}
            <Modal
                title="Chỉnh sửa danh sách"
                open={editListModalVisible}
                onCancel={() => {
                    setEditListModalVisible(false)
                    setSelectedList(null)
                    editListForm.resetFields()
                }}
                footer={null}
                style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                styles={{
                    header: {
                        borderBottom: '1px solid #e4e6ea',
                        paddingBottom: '16px',
                        marginBottom: '24px'
                    },
                    body: { padding: '0' }
                }}
            >
                <Form form={editListForm} onFinish={handleEditList}>
                    <Form.Item
                        name="title"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Tiêu đề</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                        style={{ marginBottom: '24px' }}
                    >
                        <Input
                            placeholder="Nhập tiêu đề danh sách"
                            style={{
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                padding: '8px 12px',
                                fontSize: '14px'
                            }}
                        />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button
                            onClick={() => setEditListModalVisible(false)}
                            style={{
                                marginRight: 8,
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                color: '#6b778c',
                                fontWeight: 500
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={listsLoading}
                            style={{
                                borderRadius: '8px',
                                background: '#0052cc',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Cập nhật
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Delete List Modal */}
            <Modal
                open={deleteListModalVisible}
                onCancel={() => {
                    setDeleteListModalVisible(false)
                    setSelectedList(null)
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
                                setDeleteListModalVisible(false)
                                setSelectedList(null)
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
                            onClick={handleDeleteList}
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

            {/* Create Task Modal */}
            <Modal
                title="Tạo task mới"
                open={createTaskModalVisible}
                onCancel={() => {
                    setCreateTaskModalVisible(false)
                    setSelectedList(null)
                    createTaskForm.resetFields()
                }}
                footer={null}
                width={600}
                style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                styles={{
                    header: {
                        borderBottom: '1px solid #e4e6ea',
                        paddingBottom: '16px',
                        marginBottom: '24px'
                    },
                    body: { padding: '0' }
                }}
            >
                <Form form={createTaskForm} onFinish={handleCreateTask}>
                    <Form.Item
                        name="title"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Tiêu đề</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                        style={{ marginBottom: '20px' }}
                    >
                        <Input
                            placeholder="Nhập tiêu đề task"
                            style={{
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                padding: '8px 12px',
                                fontSize: '14px'
                            }}
                        />
                    </Form.Item>
                    <Form.Item
                        name="description"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Mô tả</span>}
                        style={{ marginBottom: '20px' }}
                    >
                        <TextArea
                            rows={3}
                            placeholder="Nhập mô tả task"
                            style={{
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                padding: '8px 12px',
                                fontSize: '14px'
                            }}
                        />
                    </Form.Item>
                    <Form.Item
                        name="due_date"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Hạn hoàn thành</span>}
                        style={{ marginBottom: '20px' }}
                    >
                        <DatePicker
                            showTime
                            style={{
                                width: '100%',
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea'
                            }}
                        />
                    </Form.Item>
                    <Form.Item
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Tags</span>}
                        style={{ marginBottom: '24px' }}
                    >
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                            {tags.map((tag) => (
                                <div
                                    key={tag.id}
                                    onClick={() => {
                                        if (selectedTags.includes(tag.content)) {
                                            setSelectedTags(selectedTags.filter(t => t !== tag.content))
                                        } else {
                                            setSelectedTags([...selectedTags, tag.content])
                                        }
                                    }}
                                    style={{
                                        background: selectedTags.includes(tag.content) ? tag.color || '#e4e6ea' : '#f4f5f7',
                                        color: selectedTags.includes(tag.content) ? '#ffffff' : '#6b778c',
                                        fontSize: '12px',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        border: selectedTags.includes(tag.content) ? 'none' : '1px solid #e4e6ea',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {tag.content}
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: '12px', color: '#6b778c' }}>
                                Click vào tag để chọn/bỏ chọn
                            </div>
                            <Button
                                type="link"
                                size="small"
                                onClick={() => {
                                    const newTagContent = prompt('Nhập tên tag mới:')
                                    if (newTagContent && newTagContent.trim()) {
                                        // Tạo tag mới với màu mặc định
                                        const colors = ['#ff5630', '#ffab00', '#36b37e', '#0052cc', '#6554c0', '#ff8b00']
                                        const randomColor = colors[Math.floor(Math.random() * colors.length)]

                                        // Thêm vào danh sách selectedTags
                                        setSelectedTags([...selectedTags, newTagContent.trim()])

                                        // Tạo tag trong database (nếu cần)
                                        dispatch(createTag({
                                            content: newTagContent.trim(),
                                            color: randomColor,
                                            task_id: null // Sẽ được cập nhật khi tạo task
                                        }))
                                    }
                                }}
                                style={{ padding: 0, fontSize: '12px' }}
                            >
                                + Tạo tag mới
                            </Button>
                        </div>
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button
                            onClick={() => setCreateTaskModalVisible(false)}
                            style={{
                                marginRight: 8,
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                color: '#6b778c',
                                fontWeight: 500
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={tasksLoading}
                            style={{
                                borderRadius: '8px',
                                background: '#0052cc',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Tạo
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Edit Task Modal */}
            <Modal
                title="Chỉnh sửa task"
                open={editTaskModalVisible}
                onCancel={() => {
                    setEditTaskModalVisible(false)
                    setSelectedTask(null)
                    editTaskForm.resetFields()
                }}
                footer={null}
                width={600}
                style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                styles={{
                    header: {
                        borderBottom: '1px solid #e4e6ea',
                        paddingBottom: '16px',
                        marginBottom: '24px'
                    },
                    body: { padding: '0' }
                }}
            >
                <Form form={editTaskForm} onFinish={handleEditTask}>
                    <Form.Item
                        name="title"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Tiêu đề</span>}
                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                        style={{ marginBottom: '20px' }}
                    >
                        <Input
                            placeholder="Nhập tiêu đề task"
                            style={{
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                padding: '8px 12px',
                                fontSize: '14px'
                            }}
                        />
                    </Form.Item>
                    <Form.Item
                        name="description"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Mô tả</span>}
                        style={{ marginBottom: '20px' }}
                    >
                        <TextArea
                            rows={3}
                            placeholder="Nhập mô tả task"
                            style={{
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                padding: '8px 12px',
                                fontSize: '14px'
                            }}
                        />
                    </Form.Item>
                    <Form.Item
                        name="due_date"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Hạn hoàn thành</span>}
                        style={{ marginBottom: '20px' }}
                    >
                        <DatePicker
                            showTime
                            style={{
                                width: '100%',
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea'
                            }}
                        />
                    </Form.Item>
                    <Form.Item
                        name="list_id"
                        label={<span style={{ color: '#172b4d', fontWeight: 600, fontSize: '14px' }}>Danh sách</span>}
                        style={{ marginBottom: '24px' }}
                    >
                        <Select
                            placeholder="Chọn danh sách"
                            style={{
                                borderRadius: '8px'
                            }}
                        >
                            {lists.map(list => (
                                <Select.Option key={list.id} value={list.id}>
                                    {list.title}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button
                            onClick={() => setEditTaskModalVisible(false)}
                            style={{
                                marginRight: 8,
                                borderRadius: '8px',
                                border: '1px solid #e4e6ea',
                                color: '#6b778c',
                                fontWeight: 500
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={tasksLoading}
                            style={{
                                borderRadius: '8px',
                                background: '#0052cc',
                                border: 'none',
                                fontWeight: 500
                            }}
                        >
                            Cập nhật
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Delete Task Modal */}
            <Modal
                open={deleteTaskModalVisible}
                onCancel={() => {
                    setDeleteTaskModalVisible(false)
                    setSelectedTask(null)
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
                                setDeleteTaskModalVisible(false)
                                setSelectedTask(null)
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
                            onClick={handleDeleteTask}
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

            {/* Filter Modal */}
            <Modal
                open={filterModalVisible}
                onCancel={() => setFilterModalVisible(false)}
                footer={null}
                width={384}
                style={{
                    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    top: 50
                }}
                styles={{
                    header: {
                        background: '#ffffff',
                        borderBottom: 'none',
                        padding: '0',
                        height: '48px',
                        borderRadius: '8px 8px 0 0',
                        boxShadow: '0 4px 4px rgba(0, 0, 0, 0.25)'
                    },
                    body: {
                        padding: '0',
                        background: '#ffffff',
                        borderRadius: '0 0 8px 8px',
                        boxShadow: '0 4px 4px rgba(0, 0, 0, 0.25)'
                    },
                    mask: {
                        background: 'rgba(0, 0, 0, 0.45)'
                    }
                }}
                title={null}
            >
                <div style={{
                    background: '#ffffff',
                    borderRadius: '8px',
                    boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25), 0 8px 12px rgba(9, 30, 66, 0.15)'
                }}>
                    {/* Header */}
                    <div style={{
                        height: '48px',
                        background: '#ffffff',
                        borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0 16px',
                        borderRadius: '8px 8px 0 0',
                        position: 'relative'
                    }}>
                        <div style={{
                            position: 'absolute',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            display: 'flex',
                            alignItems: 'center'
                        }}>
                            <span style={{
                                color: '#44546f',
                                fontSize: '14px',
                                fontWeight: 600
                            }}>
                                Filter
                            </span>
                        </div>
                        <Button
                            type="text"
                            icon={<CloseOutlined />}
                            onClick={() => setFilterModalVisible(false)}
                            style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '6px',
                                border: 'none',
                                color: '#6b778c',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'transparent',
                                marginLeft: 'auto'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)'
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'transparent'
                            }}
                        />
                    </div>

                    {/* Content */}
                    <div style={{
                        padding: '16px 16px 20px 16px',
                        background: '#ffffff',
                        borderRadius: '0 0 8px 8px'
                    }}>
                        <Form form={filterForm} onFinish={handleApplyFilter}>
                            {/* Keyword Search */}
                            <div style={{ marginBottom: '20px' }}>
                                <div style={{
                                    color: '#44546f',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    marginBottom: '8px'
                                }}>
                                    Keyword
                                </div>
                                <Input
                                    placeholder="Enter a keyword…"
                                    style={{
                                        height: '36px',
                                        borderRadius: '3px',
                                        border: '1px solid #d1d5db',
                                        background: '#ffffff',
                                        fontSize: '14px',
                                        padding: '0 12px',
                                        boxShadow: 'inset 0 0 0 1px #d1d5db'
                                    }}
                                />
                                <div style={{
                                    color: '#44546f',
                                    fontSize: '12px',
                                    marginTop: '4px'
                                }}>
                                    Search cards, comments, and more
                                </div>
                            </div>

                            {/* Card Status */}
                            <div style={{ marginBottom: '20px' }}>
                                <div style={{
                                    color: '#44546f',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    marginBottom: '8px'
                                }}>
                                    Card status
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '36px' }}>
                                        <Checkbox
                                            style={{ marginRight: '8px' }}
                                            name="status"
                                            value="complete"
                                        />
                                        <span style={{ color: '#172b4d', fontSize: '14px' }}>Marked as complete</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '36px' }}>
                                        <Checkbox
                                            style={{ marginRight: '8px' }}
                                            name="status"
                                            value="pending"
                                        />
                                        <span style={{ color: '#172b4d', fontSize: '14px' }}>Not marked as complete</span>
                                    </div>
                                </div>
                            </div>

                            {/* Due Date */}
                            <div style={{ marginBottom: '20px' }}>
                                <div style={{
                                    color: '#44546f',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    marginBottom: '8px'
                                }}>
                                    Due date
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '40px' }}>
                                        <input
                                            type="radio"
                                            name="dueDate"
                                            value="none"
                                            style={{ marginRight: '8px', width: '16px', height: '16px' }}
                                        />
                                        <span style={{ color: '#44546f', fontSize: '14px' }}>No dates</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '40px' }}>
                                        <input
                                            type="radio"
                                            name="dueDate"
                                            value="overdue"
                                            style={{ marginRight: '8px', width: '16px', height: '16px' }}
                                        />
                                        <span style={{ color: '#172b4d', fontSize: '14px' }}>Overdue</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '40px' }}>
                                        <input
                                            type="radio"
                                            name="dueDate"
                                            value="upcoming"
                                            style={{ marginRight: '8px', width: '16px', height: '16px' }}
                                        />
                                        <span style={{ color: '#172b4d', fontSize: '14px' }}>Due in the next day</span>
                                    </div>
                                </div>
                            </div>

                            {/* Labels */}
                            <div style={{ marginBottom: '20px' }}>
                                <div style={{
                                    color: '#44546f',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    marginBottom: '8px'
                                }}>
                                    Labels
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '32px' }}>
                                        <Checkbox
                                            style={{ marginRight: '8px' }}
                                            name="labels"
                                            value="none"
                                        />
                                        <span style={{ color: '#44546f', fontSize: '14px' }}>No labels</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '40px' }}>
                                        <Checkbox
                                            style={{ marginRight: '8px' }}
                                            name="labels"
                                            value="green"
                                        />
                                        <div style={{
                                            width: '312px',
                                            height: '32px',
                                            borderRadius: '3px',
                                            background: '#4bce97',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <span style={{ color: '#ffffff', fontSize: '14px', fontWeight: 500 }}>Green</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '40px' }}>
                                        <Checkbox
                                            style={{ marginRight: '8px' }}
                                            name="labels"
                                            value="yellow"
                                        />
                                        <div style={{
                                            width: '312px',
                                            height: '32px',
                                            borderRadius: '3px',
                                            background: '#f5cd47',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <span style={{ color: '#ffffff', fontSize: '14px', fontWeight: 500 }}>Yellow</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', height: '40px' }}>
                                        <Checkbox
                                            style={{ marginRight: '8px' }}
                                            name="labels"
                                            value="orange"
                                        />
                                        <div style={{
                                            width: '312px',
                                            height: '32px',
                                            borderRadius: '3px',
                                            background: '#ff9f1a',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <span style={{ color: '#ffffff', fontSize: '14px', fontWeight: 500 }}>Orange</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Separator */}
                            <div style={{
                                height: '1px',
                                background: 'rgba(9, 30, 66, 0.14)',
                                margin: '16px 0'
                            }} />

                            {/* Select Labels Dropdown */}
                            <div style={{ marginBottom: '20px' }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    height: '40px',
                                    background: '#ffffff',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '3px',
                                    padding: '0 8px'
                                }}>
                                    <div style={{
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: '2px',
                                        border: '1px solid #6b778c',
                                        background: '#ffffff',
                                        marginRight: '8px'
                                    }} />
                                    <div style={{
                                        flex: 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}>
                                        <span style={{ color: '#6b778c', fontSize: '14px' }}>Select labels</span>
                                        <div style={{
                                            width: '24px',
                                            height: '24px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <div style={{
                                                width: '8px',
                                                height: '5px',
                                                background: '#44546f',
                                                clipPath: 'polygon(0 0, 100% 0, 50% 100%)'
                                            }} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Separator */}
                            <div style={{
                                height: '1px',
                                background: 'rgba(9, 30, 66, 0.14)',
                                margin: '16px 0'
                            }} />

                            {/* Any Match Dropdown */}
                            <div style={{ marginBottom: '20px' }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    height: '40px',
                                    background: '#ffffff',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '3px',
                                    padding: '0 8px'
                                }}>
                                    <div style={{
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: '2px',
                                        border: '1px solid #6b778c',
                                        background: '#ffffff',
                                        marginRight: '8px'
                                    }} />
                                    <div style={{
                                        flex: 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}>
                                        <span style={{ color: '#172b4d', fontSize: '14px' }}>Any match</span>
                                        <div style={{
                                            width: '24px',
                                            height: '24px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <div style={{
                                                width: '8px',
                                                height: '5px',
                                                background: '#44546f',
                                                clipPath: 'polygon(0 0, 100% 0, 50% 100%)'
                                            }} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Apply Button */}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                marginTop: '16px',
                                paddingTop: '16px',
                                borderTop: '1px solid rgba(9, 30, 66, 0.14)'
                            }}>
                                <Button
                                    type="primary"
                                    onClick={() => {
                                        const form = filterForm.getFieldsValue()
                                        handleApplyFilter(form)
                                    }}
                                    style={{
                                        background: '#0052cc',
                                        border: 'none',
                                        borderRadius: '3px',
                                        height: '32px',
                                        padding: '0 16px',
                                        fontSize: '14px',
                                        fontWeight: 500
                                    }}
                                >
                                    Apply
                                </Button>
                            </div>
                        </Form>
                    </div>
                </div>
            </Modal>
        </div>
    )
}

export default BoardDetailPage

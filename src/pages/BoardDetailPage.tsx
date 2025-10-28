import React, { useEffect, useState } from 'react'
import { Typography, Card, Button, Modal, Form, Input, Select, DatePicker, message, Row, Col, Tag as AntTag, Checkbox, Empty, Space, Dropdown, Menu } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, FilterOutlined, SearchOutlined, MoreOutlined, FileTextOutlined, CheckOutlined, StarOutlined, TableOutlined, CloseOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { fetchBoards, toggleStarBoard } from '../store/slices/boardsSlice'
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
    const [createLabelModalVisible, setCreateLabelModalVisible] = useState(false)
    const [selectLabelModalVisible, setSelectLabelModalVisible] = useState(false)
    const [selectedList, setSelectedList] = useState<List | null>(null)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [taskFilter, setTaskFilter] = useState<TaskFilter>({})
    const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [newLabelName, setNewLabelName] = useState('')
    const [selectedLabelColor, setSelectedLabelColor] = useState<string>('#bbf4d4')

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

    const handleToggleStar = async () => {
        if (!currentBoard) return

        try {
            await dispatch(toggleStarBoard({
                id: currentBoard.id,
                isStarred: !currentBoard.is_starred
            })).unwrap()

            // Update local state immediately for better UX
            setCurrentBoard(prev => prev ? { ...prev, is_starred: !prev.is_starred } : null)

            message.success(currentBoard.is_starred ? 'Đã bỏ khỏi danh sách yêu thích' : 'Đã thêm vào danh sách yêu thích')
        } catch (error: any) {
            message.error(error || 'Cập nhật trạng thái yêu thích thất bại!')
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

    const handleCreateLabel = async () => {
        if (!newLabelName.trim()) {
            message.error('Vui lòng nhập tên label!')
            return
        }

        try {
            const newTag = await dispatch(createTag({
                content: newLabelName,
                color: selectedLabelColor,
                task_id: null
            })).unwrap()

            // Nếu đang trong Create Task Modal, tự động thêm label mới vào selectedTags
            if (createTaskModalVisible && newTag) {
                setSelectedTags([...selectedTags, newTag.content])
            }

            message.success('Tạo label thành công!')
            setCreateLabelModalVisible(false)
            setNewLabelName('')
            setSelectedLabelColor('#bbf4d4')
        } catch (error: any) {
            message.error(error || 'Tạo label thất bại!')
        }
    }

    const handleSelectLabel = (tagContent: string) => {
        if (selectedTags.includes(tagContent)) {
            setSelectedTags(selectedTags.filter(t => t !== tagContent))
        } else {
            setSelectedTags([...selectedTags, tagContent])
        }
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
                        onClick={handleToggleStar}
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '3px',
                            border: 'none',
                            color: currentBoard?.is_starred ? '#ffab00' : '#172b4d',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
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
                flexWrap: 'wrap',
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
                            background: 'rgb(240, 241, 243)', // #F0F1F3 from Figma
                            borderRadius: '12px',
                            padding: '8px',
                            boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25)',
                            height: '310px',
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                    >
                        {/* List Header */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '0'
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
                                    height: '32px'
                                }}
                                onBlur={(e) => {
                                    if (e.target.value !== list.title) {
                                        setSelectedList(list)
                                        editListForm.setFieldsValue({ title: e.target.value })
                                        editListForm.submit()
                                    }
                                }}
                            />
                            <Dropdown
                                menu={{
                                    items: [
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
                                    ]
                                }}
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
                                        color: '#626f86',
                                        padding: 0,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation()
                                    }}
                                />
                            </Dropdown>
                        </div>

                        {/* Separator */}
                        <div style={{
                            height: '8px',
                            width: '100%',
                            margin: '0 0 8px 0'
                        }} />

                        {/* Tasks Container */}
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            marginBottom: '8px',
                            padding: '4px',
                            flex: 1,
                            overflowY: 'auto',
                            overflowX: 'hidden'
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
                                        position: 'relative',
                                        minHeight: '36px',
                                        overflow: 'hidden'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(9, 30, 66, 0.15)'
                                        const menu = e.currentTarget.querySelector('.task-card-menu') as HTMLElement
                                        if (menu) menu.style.display = 'flex'
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25)'
                                        const menu = e.currentTarget.querySelector('.task-card-menu') as HTMLElement
                                        if (menu) menu.style.display = 'none'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                                        <div style={{ marginTop: '2px' }}>
                                            {task.status === 'complete' ? (
                                                <Checkbox
                                                    checked={true}
                                                    onChange={(e) => {
                                                        e.stopPropagation()
                                                        handleToggleTaskStatus(task)
                                                    }}
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                    }}
                                                    style={{
                                                        width: '20px',
                                                        height: '20px',
                                                        borderRadius: '3px'
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleToggleTaskStatus(task)
                                                    }}
                                                    style={{
                                                        width: '20px',
                                                        height: '20px',
                                                        border: '2px solid transparent',
                                                        cursor: 'pointer'
                                                    }}
                                                />
                                            )}
                                        </div>
                                        <div
                                            style={{
                                                flex: 1,
                                                minWidth: 0,
                                                cursor: 'pointer'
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
                                            <div style={{
                                                fontSize: '14px',
                                                color: task.status === 'complete' ? '#6b778c' : '#172b4d',
                                                textDecoration: task.status === 'complete' ? 'line-through' : 'none',
                                                lineHeight: '20px',
                                                fontWeight: task.status === 'complete' ? 400 : 500
                                            }}>
                                                {task.title}
                                            </div>
                                        </div>
                                        {/* Hover Menu */}
                                        <div style={{
                                            display: 'none',
                                            position: 'absolute',
                                            right: '8px',
                                            top: '4px',
                                            background: '#ffffff',
                                            borderRadius: '4px',
                                            boxShadow: '0 2px 8px rgba(9, 30, 66, 0.15)',
                                            padding: '4px',
                                            gap: '4px',
                                            flexDirection: 'row'
                                        }}
                                            className="task-card-menu"
                                        >
                                            {/* Mark Complete Button */}
                                            <div
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    handleToggleTaskStatus(task)
                                                }}
                                                style={{
                                                    height: '24px',
                                                    width: '24px',
                                                    padding: 0,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    background: task.status === 'complete' ? '#e3fcef' : 'transparent',
                                                    color: task.status === 'complete' ? '#22a06b' : '#626f86',
                                                    transition: 'all 0.2s ease',
                                                    flexShrink: 0
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = '#f4f5f7'
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = task.status === 'complete' ? '#e3fcef' : 'transparent'
                                                }}
                                            >
                                                <CheckOutlined style={{ fontSize: '12px' }} />
                                            </div>

                                            {/* Edit Button */}
                                            <div
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setSelectedTask(task)
                                                    editTaskForm.setFieldsValue({
                                                        title: task.title,
                                                        description: task.description,
                                                        due_date: task.due_date ? dayjs(task.due_date) : undefined,
                                                        list_id: task.list_id
                                                    })
                                                    setEditTaskModalVisible(true)
                                                }}
                                                style={{
                                                    height: '24px',
                                                    width: '24px',
                                                    padding: 0,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    color: '#626f86',
                                                    transition: 'all 0.2s ease',
                                                    flexShrink: 0
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = '#f4f5f7'
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = 'transparent'
                                                }}
                                            >
                                                <EditOutlined style={{ fontSize: '12px' }} />
                                            </div>

                                            {/* Delete Button */}
                                            <div
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setSelectedTask(task)
                                                    setDeleteTaskModalVisible(true)
                                                }}
                                                style={{
                                                    height: '24px',
                                                    width: '24px',
                                                    padding: 0,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    color: '#de350b',
                                                    transition: 'all 0.2s ease',
                                                    flexShrink: 0
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = '#feece8'
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = 'transparent'
                                                }}
                                            >
                                                <DeleteOutlined style={{ fontSize: '12px' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add Task Button */}
                        <div style={{
                            marginTop: 'auto',
                            paddingTop: '8px'
                        }}>
                            <div
                                style={{
                                    background: '#ffffff',
                                    borderRadius: '8px',
                                    padding: '8px',
                                    cursor: 'pointer',
                                    border: '2px dashed #d1d5db',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '8px',
                                    transition: 'all 0.2s ease'
                                }}
                                onClick={() => {
                                    setSelectedList(list)
                                    setCreateTaskModalVisible(true)
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = '#0c66e4'
                                    e.currentTarget.style.background = '#f1f2f4'
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = '#d1d5db'
                                    e.currentTarget.style.background = '#ffffff'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    flex: 1
                                }}>
                                    <PlusOutlined style={{ fontSize: '16px', color: '#626f86' }} />
                                    <span style={{
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        color: '#626f86'
                                    }}>
                                        Add a card
                                    </span>
                                </div>
                            </div>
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
            {createListModalVisible && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setCreateListModalVisible(false)
                            createListForm.resetFields()
                        }
                    }}
                >
                    <div style={{
                        background: '#f1f3f5',
                        borderRadius: '12px',
                        padding: '8px',
                        boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25)',
                        width: '272px',
                        height: '88px',
                        position: 'relative'
                    }}>
                        <Form form={createListForm} onFinish={handleCreateList}>
                            <Form.Item
                                name="title"
                                style={{ marginBottom: '8px' }}
                                rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                            >
                                <Input
                                    placeholder="Enter list name…"
                                    style={{
                                        borderRadius: '4px',
                                        border: 'none',
                                        background: '#ffffff',
                                        padding: '6px 12px',
                                        fontSize: '14px',
                                        color: '#172b4d',
                                        height: '32px',
                                        boxShadow: 'inset 0 0 0 1px #858a94',
                                        outline: 'none'
                                    }}
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === 'Escape') {
                                            setCreateListModalVisible(false)
                                            createListForm.resetFields()
                                        }
                                    }}
                                />
                            </Form.Item>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                height: '32px'
                            }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={listsLoading}
                                    style={{
                                        borderRadius: '3px',
                                        background: '#0c66e4',
                                        border: 'none',
                                        color: '#ffffff',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        height: '32px',
                                        padding: '0 12px',
                                        minWidth: '73px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Add list
                                </Button>
                                <Button
                                    type="text"
                                    onClick={() => {
                                        setCreateListModalVisible(false)
                                        createListForm.resetFields()
                                    }}
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '3px',
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#172b4d',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: 0,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <CloseOutlined style={{ fontSize: '16px' }} />
                                </Button>
                            </div>
                        </Form>
                    </div>
                </div>
            )}

            {/* Edit List Modal */}
            {editListModalVisible && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setEditListModalVisible(false)
                            setSelectedList(null)
                            editListForm.resetFields()
                        }
                    }}
                >
                    <div style={{
                        background: '#f1f3f5',
                        borderRadius: '12px',
                        padding: '8px',
                        boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 1px 2px rgba(9, 30, 66, 0.25)',
                        width: '272px',
                        height: '88px',
                        position: 'relative'
                    }}>
                        <Form form={editListForm} onFinish={handleEditList}>
                            <Form.Item
                                name="title"
                                style={{ marginBottom: '8px' }}
                                rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                            >
                                <Input
                                    placeholder="Enter list name…"
                                    style={{
                                        borderRadius: '4px',
                                        border: 'none',
                                        background: '#ffffff',
                                        padding: '6px 12px',
                                        fontSize: '14px',
                                        color: '#172b4d',
                                        height: '32px',
                                        boxShadow: 'inset 0 0 0 1px #858a94',
                                        outline: 'none'
                                    }}
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === 'Escape') {
                                            setEditListModalVisible(false)
                                            setSelectedList(null)
                                            editListForm.resetFields()
                                        }
                                    }}
                                />
                            </Form.Item>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                height: '32px'
                            }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={listsLoading}
                                    style={{
                                        borderRadius: '3px',
                                        background: '#0c66e4',
                                        border: 'none',
                                        color: '#ffffff',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        height: '32px',
                                        padding: '0 12px',
                                        minWidth: '73px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Update list
                                </Button>
                                <Button
                                    type="text"
                                    onClick={() => {
                                        setEditListModalVisible(false)
                                        setSelectedList(null)
                                        editListForm.resetFields()
                                    }}
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '3px',
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#172b4d',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: 0,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <CloseOutlined style={{ fontSize: '16px' }} />
                                </Button>
                            </div>
                        </Form>
                    </div>
                </div>
            )}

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
            {createTaskModalVisible && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.45)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'center',
                        zIndex: 1000,
                        paddingTop: '20px',
                        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setCreateTaskModalVisible(false)
                            setSelectedList(null)
                            createTaskForm.resetFields()
                        }
                    }}
                >
                    <div style={{
                        background: '#f1f3f5',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        width: '768px',
                        maxWidth: '90vw',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        {/* Header */}
                        <div style={{
                            height: '64px',
                            background: '#ffffff',
                            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0 16px',
                            position: 'relative'
                        }}>
                            <div style={{
                                position: 'absolute',
                                left: '50%',
                                transform: 'translateX(-50%)'
                            }}>
                                <Title level={4} style={{
                                    margin: 0,
                                    fontSize: '20px',
                                    fontWeight: 600,
                                    color: '#172b4d'
                                }}>
                                    Create Task
                                </Title>
                            </div>
                            <Button
                                type="text"
                                icon={<CloseOutlined />}
                                onClick={() => {
                                    setCreateTaskModalVisible(false)
                                    setSelectedList(null)
                                    createTaskForm.resetFields()
                                }}
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    color: '#6b778c',
                                    marginLeft: 'auto'
                                }}
                            />
                        </div>

                        {/* Main Content */}
                        <div style={{
                            padding: '8px',
                            display: 'flex',
                            gap: '8px',
                            minHeight: '500px'
                        }}>
                            {/* Left Section - Main Content */}
                            <div style={{
                                flex: 1,
                                background: '#ffffff',
                                borderRadius: '8px',
                                padding: '16px'
                            }}>
                                <Form form={createTaskForm} onFinish={handleCreateTask}>
                                    {/* Title Input */}
                                    <Form.Item
                                        name="title"
                                        style={{ marginBottom: '24px' }}
                                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                                    >
                                        <Input
                                            placeholder="Enter a title…"
                                            style={{
                                                height: '36px',
                                                borderRadius: '3px',
                                                border: '1px solid #d1d5db',
                                                background: '#ffffff',
                                                fontSize: '14px',
                                                padding: '0 8px',
                                                fontWeight: 600
                                            }}
                                        />
                                    </Form.Item>

                                    {/* Description */}
                                    <Form.Item
                                        name="description"
                                        style={{ marginBottom: '24px' }}
                                    >
                                        <TextArea
                                            rows={5}
                                            placeholder="Add a description…"
                                            style={{
                                                borderRadius: '3px',
                                                border: '1px solid #d1d5db',
                                                background: '#ffffff',
                                                fontSize: '14px',
                                                padding: '8px',
                                                resize: 'none'
                                            }}
                                        />
                                    </Form.Item>

                                    {/* Labels Section */}
                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            marginBottom: '8px'
                                        }}>
                                            <div style={{
                                                width: '16px',
                                                height: '16px'
                                            }}>
                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M10.435 2L14 5.565v7.435c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V2.8c0-1.1.9-2 2-2h5.565L10.435 2zM9.5 2.5L13 6v7c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1V3c0-.6.4-1 1-1h5.5zM11 9V6.5c0-.3-.2-.5-.5-.5S10 6.2 10 6.5V9c0 .3.2.5.5.5s.5-.2.5-.5zm-5.5 0c0-.3-.2-.5-.5-.5s-.5.2-.5.5v3c0 .3.2.5.5.5s.5-.2.5-.5V9zm2-1c.3 0 .5.2.5.5v5c0 .3-.2.5-.5.5s-.5-.2-.5-.5v-5c0-.3.2-.5.5-.5z" fill="#44546f" />
                                                </svg>
                                            </div>
                                            <span style={{
                                                color: '#44546f',
                                                fontSize: '14px',
                                                fontWeight: 600
                                            }}>
                                                Labels
                                            </span>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '8px'
                                        }}>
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
                                                        height: '32px',
                                                        borderRadius: '3px',
                                                        background: selectedTags.includes(tag.content) ? (tag.color || '#e4e6ea') : '#f4f5f7',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        padding: '0 8px',
                                                        fontSize: '14px',
                                                        fontWeight: 500,
                                                        color: selectedTags.includes(tag.content) ? '#ffffff' : '#6b778c',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                >
                                                    {tag.content}
                                                </div>
                                            ))}
                                        </div>
                                        <Button
                                            type="text"
                                            icon={<PlusOutlined />}
                                            onClick={() => {
                                                setSelectLabelModalVisible(true)
                                            }}
                                            style={{
                                                marginTop: '8px',
                                                height: '32px',
                                                borderRadius: '3px',
                                                background: '#f4f5f7',
                                                border: 'none',
                                                color: '#172b4d',
                                                fontSize: '14px',
                                                fontWeight: 500,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                padding: '0 8px'
                                            }}
                                        >
                                            Add label
                                        </Button>
                                    </div>

                                    {/* Save Button */}
                                    <div style={{
                                        marginTop: '24px',
                                        paddingTop: '16px',
                                        borderTop: '1px solid rgba(9, 30, 66, 0.14)'
                                    }}>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            loading={tasksLoading}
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
                                            Create task
                                        </Button>
                                    </div>
                                </Form>
                            </div>

                            {/* Right Section - Sidebar */}
                            <div style={{
                                width: '180px',
                                background: 'transparent',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px'
                            }}>
                                {/* Time Section */}
                                <div style={{
                                    background: '#ffffff',
                                    borderRadius: '8px',
                                    padding: '8px'
                                }}>
                                    <div style={{
                                        color: '#44546f',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        marginBottom: '8px',
                                        padding: '0 4px'
                                    }}>
                                        TIME
                                    </div>
                                    <Form.Item
                                        name="due_date"
                                        style={{ marginBottom: 0 }}
                                    >
                                        <DatePicker
                                            showTime
                                            format="MMM D, YYYY h:mm A"
                                            style={{
                                                width: '100%',
                                                height: '32px',
                                                borderRadius: '3px'
                                            }}
                                            placeholder="Set due date"
                                        />
                                    </Form.Item>
                                </div>

                                {/* Labels Section */}
                                <div style={{
                                    background: '#ffffff',
                                    borderRadius: '8px',
                                    padding: '8px'
                                }}>
                                    <div style={{
                                        color: '#44546f',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        marginBottom: '8px',
                                        padding: '0 4px'
                                    }}>
                                        LABELS
                                    </div>
                                    <Button
                                        type="text"
                                        icon={<PlusOutlined />}
                                        style={{
                                            width: '100%',
                                            height: '32px',
                                            borderRadius: '3px',
                                            background: '#f4f5f7',
                                            border: 'none',
                                            color: '#172b4d',
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'flex-start',
                                            gap: '8px'
                                        }}
                                        onClick={() => {
                                            setSelectLabelModalVisible(true)
                                        }}
                                    >
                                        Add label
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Task Modal */}
            {editTaskModalVisible && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.45)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'center',
                        zIndex: 1000,
                        paddingTop: '20px',
                        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setEditTaskModalVisible(false)
                            setSelectedTask(null)
                            editTaskForm.resetFields()
                        }
                    }}
                >
                    <div style={{
                        background: '#f1f3f5',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        width: '768px',
                        maxWidth: '90vw',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        {/* Header */}
                        <div style={{
                            height: '64px',
                            background: '#ffffff',
                            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0 16px',
                            position: 'relative'
                        }}>
                            <div style={{
                                position: 'absolute',
                                left: '50%',
                                transform: 'translateX(-50%)'
                            }}>
                                <Title level={4} style={{
                                    margin: 0,
                                    fontSize: '20px',
                                    fontWeight: 600,
                                    color: '#172b4d'
                                }}>
                                    {selectedTask?.title || 'Task Details'}
                                </Title>
                            </div>
                            <Button
                                type="text"
                                icon={<CloseOutlined />}
                                onClick={() => {
                                    setEditTaskModalVisible(false)
                                    setSelectedTask(null)
                                    editTaskForm.resetFields()
                                }}
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    color: '#6b778c',
                                    marginLeft: 'auto'
                                }}
                            />
                        </div>

                        {/* Main Content */}
                        <div style={{
                            padding: '8px',
                            display: 'flex',
                            gap: '8px',
                            minHeight: '500px'
                        }}>
                            {/* Left Section - Main Content */}
                            <div style={{
                                flex: 1,
                                background: '#ffffff',
                                borderRadius: '8px',
                                padding: '16px'
                            }}>
                                <Form form={editTaskForm} onFinish={handleEditTask}>
                                    {/* Title Input */}
                                    <Form.Item
                                        name="title"
                                        style={{ marginBottom: '24px' }}
                                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                                    >
                                        <Input
                                            placeholder="Enter a title…"
                                            style={{
                                                height: '36px',
                                                borderRadius: '3px',
                                                border: '1px solid #d1d5db',
                                                background: '#ffffff',
                                                fontSize: '14px',
                                                padding: '0 8px',
                                                fontWeight: 600
                                            }}
                                        />
                                    </Form.Item>

                                    {/* Description */}
                                    <Form.Item
                                        name="description"
                                        style={{ marginBottom: '24px' }}
                                    >
                                        <TextArea
                                            rows={5}
                                            placeholder="Add a description…"
                                            style={{
                                                borderRadius: '3px',
                                                border: '1px solid #d1d5db',
                                                background: '#ffffff',
                                                fontSize: '14px',
                                                padding: '8px',
                                                resize: 'none'
                                            }}
                                        />
                                    </Form.Item>

                                    {/* Labels Section */}
                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            marginBottom: '8px'
                                        }}>
                                            <div style={{
                                                width: '16px',
                                                height: '16px'
                                            }}>
                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                    <path fillRule="evenodd" clipRule="evenodd" d="M10.435 2L14 5.565v7.435c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V2.8c0-1.1.9-2 2-2h5.565L10.435 2zM9.5 2.5L13 6v7c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1V3c0-.6.4-1 1-1h5.5zM11 9V6.5c0-.3-.2-.5-.5-.5S10 6.2 10 6.5V9c0 .3.2.5.5.5s.5-.2.5-.5zm-5.5 0c0-.3-.2-.5-.5-.5s-.5.2-.5.5v3c0 .3.2.5.5.5s.5-.2.5-.5V9zm2-1c.3 0 .5.2.5.5v5c0 .3-.2.5-.5.5s-.5-.2-.5-.5v-5c0-.3.2-.5.5-.5z" fill="#44546f" />
                                                </svg>
                                            </div>
                                            <span style={{
                                                color: '#44546f',
                                                fontSize: '14px',
                                                fontWeight: 600
                                            }}>
                                                Labels
                                            </span>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '8px'
                                        }}>
                                            {getTaskTags(selectedTask?.id || 0).map((tag) => (
                                                <div
                                                    key={tag.id}
                                                    style={{
                                                        height: '32px',
                                                        borderRadius: '3px',
                                                        background: tag.color || '#e4e6ea',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        padding: '0 8px',
                                                        fontSize: '14px',
                                                        fontWeight: 500,
                                                        color: '#ffffff'
                                                    }}
                                                >
                                                    {tag.content}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Save Button */}
                                    <div style={{
                                        marginTop: '24px',
                                        paddingTop: '16px',
                                        borderTop: '1px solid rgba(9, 30, 66, 0.14)'
                                    }}>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            loading={tasksLoading}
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
                                            Save changes
                                        </Button>
                                    </div>
                                </Form>
                            </div>

                            {/* Right Section - Sidebar */}
                            <div style={{
                                width: '180px',
                                background: 'transparent',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px'
                            }}>
                                {/* Time Section */}
                                <div style={{
                                    background: '#ffffff',
                                    borderRadius: '8px',
                                    padding: '8px'
                                }}>
                                    <div style={{
                                        color: '#44546f',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        marginBottom: '8px',
                                        padding: '0 4px'
                                    }}>
                                        TIME
                                    </div>
                                    <Form.Item
                                        name="due_date"
                                        style={{ marginBottom: 0 }}
                                    >
                                        <DatePicker
                                            showTime
                                            format="MMM D, YYYY h:mm A"
                                            style={{
                                                width: '100%',
                                                height: '32px',
                                                borderRadius: '3px'
                                            }}
                                            placeholder="Set due date"
                                        />
                                    </Form.Item>
                                </div>

                                {/* Move Section */}
                                <div style={{
                                    background: '#ffffff',
                                    borderRadius: '8px',
                                    padding: '8px'
                                }}>
                                    <div style={{
                                        color: '#44546f',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        marginBottom: '8px',
                                        padding: '0 4px'
                                    }}>
                                        MOVE
                                    </div>
                                    <Form.Item
                                        name="list_id"
                                        style={{ marginBottom: 0 }}
                                    >
                                        <Select
                                            placeholder="Move to list"
                                            style={{
                                                width: '100%',
                                                height: '32px'
                                            }}
                                        >
                                            {lists.map(list => (
                                                <Select.Option key={list.id} value={list.id}>
                                                    {list.title}
                                                </Select.Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                </div>

                                {/* Labels Section */}
                                <div style={{
                                    background: '#ffffff',
                                    borderRadius: '8px',
                                    padding: '8px'
                                }}>
                                    <div style={{
                                        color: '#44546f',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        marginBottom: '8px',
                                        padding: '0 4px'
                                    }}>
                                        LABELS
                                    </div>
                                    <Button
                                        type="text"
                                        icon={<PlusOutlined />}
                                        style={{
                                            width: '100%',
                                            height: '32px',
                                            borderRadius: '3px',
                                            background: '#f4f5f7',
                                            border: 'none',
                                            color: '#172b4d',
                                            fontSize: '14px',
                                            fontWeight: 500,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'flex-start',
                                            gap: '8px'
                                        }}
                                        onClick={() => {
                                            setSelectLabelModalVisible(true)
                                        }}
                                    >
                                        Add label
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Select Label Modal */}
            {selectLabelModalVisible && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1002,
                        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setSelectLabelModalVisible(false)
                        }
                    }}
                >
                    <div style={{
                        background: '#ffffff',
                        borderRadius: '8px',
                        width: '304px',
                        overflow: 'hidden',
                        boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 12px 12px rgba(9, 30, 66, 0.15)'
                    }}>
                        {/* Header */}
                        <div style={{
                            height: '48px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0 8px',
                            position: 'relative'
                        }}>
                            <Button
                                type="text"
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    color: '#626f86',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 0
                                }}
                                onClick={() => {
                                    setSelectLabelModalVisible(false)
                                }}
                            >
                                <div style={{ width: '16px', height: '16px' }}>
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <path d="M6 4L10 8L6 12" stroke="#626f86" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                            </Button>
                            <div style={{
                                position: 'absolute',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                color: '#44546f',
                                fontSize: '14px',
                                fontWeight: 600
                            }}>
                                Select labels
                            </div>
                            <Button
                                type="text"
                                icon={<CloseOutlined />}
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    color: '#626f86',
                                    padding: 0
                                }}
                                onClick={() => {
                                    setSelectLabelModalVisible(false)
                                }}
                            />
                        </div>

                        {/* Content */}
                        <div style={{
                            padding: '12px',
                            maxHeight: '400px',
                            overflowY: 'auto'
                        }}>
                            {/* Existing Labels */}
                            {tags.length > 0 ? (
                                <div style={{ marginBottom: '12px' }}>
                                    {tags.map((tag) => (
                                        <div
                                            key={tag.id}
                                            onClick={() => handleSelectLabel(tag.content)}
                                            style={{
                                                height: '32px',
                                                borderRadius: '3px',
                                                background: selectedTags.includes(tag.content) ? (tag.color || '#e4e6ea') : 'transparent',
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '0 8px',
                                                fontSize: '14px',
                                                fontWeight: 500,
                                                color: selectedTags.includes(tag.content) ? '#ffffff' : '#172b4d',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                marginBottom: '4px',
                                                border: selectedTags.includes(tag.content) ? 'none' : '1px solid #e4e6ea'
                                            }}
                                        >
                                            {selectedTags.includes(tag.content) && (
                                                <CheckOutlined style={{ marginRight: '8px', color: '#ffffff' }} />
                                            )}
                                            <span>{tag.content}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{
                                    color: '#6b778c',
                                    fontSize: '14px',
                                    padding: '20px 0',
                                    textAlign: 'center'
                                }}>
                                    No labels available
                                </div>
                            )}

                            {/* Separator */}
                            <div style={{
                                height: '1px',
                                background: 'rgba(9, 30, 66, 0.14)',
                                margin: '12px 0'
                            }} />

                            {/* Create New Label Button */}
                            <Button
                                type="text"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                    setSelectLabelModalVisible(false)
                                    setCreateLabelModalVisible(true)
                                }}
                                style={{
                                    width: '100%',
                                    height: '32px',
                                    borderRadius: '3px',
                                    background: '#f4f5f7',
                                    border: 'none',
                                    color: '#172b4d',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'flex-start',
                                    gap: '8px'
                                }}
                            >
                                Create a new label
                            </Button>
                        </div>
                    </div>
                </div>
            )}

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

            {/* Create Label Modal */}
            {createLabelModalVisible && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1001,
                        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setCreateLabelModalVisible(false)
                            setNewLabelName('')
                            setSelectedLabelColor('#bbf4d4')
                        }
                    }}
                >
                    <div style={{
                        background: '#ffffff',
                        borderRadius: '8px',
                        width: '304px',
                        overflow: 'hidden',
                        boxShadow: '0 1px 3px rgba(9, 30, 66, 0.31), 0 12px 12px rgba(9, 30, 66, 0.15)'
                    }}>
                        {/* Header */}
                        <div style={{
                            height: '48px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0 8px',
                            position: 'relative'
                        }}>
                            <Button
                                type="text"
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    color: '#626f86',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 0
                                }}
                                onClick={() => {
                                    setCreateLabelModalVisible(false)
                                    setNewLabelName('')
                                    setSelectedLabelColor('#bbf4d4')
                                }}
                            >
                                <div style={{ width: '16px', height: '16px' }}>
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <path d="M10.7619 2L14 5.2381L5.66667 13.5714L2.42857 10.3333L10.7619 2Z" stroke="#626f86" strokeWidth="0.666667" />
                                        <path d="M6 6L10 10" stroke="#626f86" strokeWidth="0.666667" />
                                    </svg>
                                </div>
                            </Button>
                            <div style={{
                                position: 'absolute',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                color: '#44546f',
                                fontSize: '14px',
                                fontWeight: 600
                            }}>
                                Create label
                            </div>
                            <Button
                                type="text"
                                icon={<CloseOutlined />}
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    color: '#626f86',
                                    padding: 0
                                }}
                                onClick={() => {
                                    setCreateLabelModalVisible(false)
                                    setNewLabelName('')
                                    setSelectedLabelColor('#bbf4d4')
                                }}
                            />
                        </div>

                        {/* Container */}
                        <div style={{ padding: '12px' }}>
                            <div style={{
                                color: '#44546f',
                                fontSize: '12px',
                                fontWeight: 600,
                                marginBottom: '8px'
                            }}>
                                Title
                            </div>
                            <Input
                                value={newLabelName}
                                onChange={(e) => setNewLabelName(e.target.value)}
                                placeholder="Enter a title…"
                                style={{
                                    height: '36px',
                                    borderRadius: '3px',
                                    border: '1px solid #8a9299',
                                    background: '#ffffff',
                                    fontSize: '14px',
                                    padding: '0 8px',
                                    marginBottom: '24px'
                                }}
                            />

                            <div style={{
                                color: '#44546f',
                                fontSize: '12px',
                                fontWeight: 600,
                                marginBottom: '8px'
                            }}>
                                Select a color
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {/* First row */}
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {['#bbf4d4', '#f7e38d', '#fecca6', '#ffd5d5', '#dfdff7'].map((color, index) => (
                                        <div
                                            key={`subtle-${index}`}
                                            onClick={() => setSelectedLabelColor(color)}
                                            style={{
                                                width: '50px',
                                                height: '32px',
                                                borderRadius: '3px',
                                                background: color,
                                                cursor: 'pointer',
                                                border: selectedLabelColor === color ? '2px solid #172b4d' : 'none',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                    ))}
                                </div>
                                {/* Second row */}
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {['#4bce97', '#f5cd47', '#fe9730', '#f87168', '#9f8ef7'].map((color, index) => (
                                        <div
                                            key={`bold-${index}`}
                                            onClick={() => setSelectedLabelColor(color)}
                                            style={{
                                                width: '50px',
                                                height: '32px',
                                                borderRadius: '3px',
                                                background: color,
                                                cursor: 'pointer',
                                                border: selectedLabelColor === color ? '2px solid #172b4d' : 'none',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Separator */}
                            <div style={{
                                height: '1px',
                                background: 'rgba(9, 30, 66, 0.14)',
                                margin: '16px 0'
                            }} />

                            {/* Create Button */}
                            <Button
                                type="primary"
                                onClick={handleCreateLabel}
                                loading={tagsLoading}
                                style={{
                                    background: '#0c66e4',
                                    border: 'none',
                                    borderRadius: '3px',
                                    height: '32px',
                                    padding: '0 16px',
                                    fontSize: '14px',
                                    fontWeight: 500
                                }}
                            >
                                Create
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default BoardDetailPage

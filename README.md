# Personal Event Manager

Ứng dụng quản lý sự kiện cá nhân theo phong cách Trello được xây dựng với React + TypeScript.

## Công nghệ sử dụng

- **Frontend**: React + TypeScript
- **Form**: React Hook Form
- **State management**: Redux Toolkit (createSlice, createAsyncThunk)
- **Routing**: React Router
- **API**: Axios kết nối json-server
- **UI**: Ant Design
- **Backend giả lập**: json-server

## Cấu trúc dự án

```
src/
├── api/                  # Các định nghĩa API
│   ├── axiosInstance.ts  # Config axios và interceptor
│   ├── authApi.ts        # API cho authentication
│   ├── boardsApi.ts      # API cho CRUD board
│   ├── listsApi.ts       # API cho CRUD list
│   ├── tasksApi.ts       # API cho CRUD task
│   └── tagsApi.ts        # API cho CRUD tag
├── components/           # Các component tái sử dụng
│   ├── Navbar.tsx
│   └── Sidebar.tsx
├── context/              # Context API
│   └── ThemeContext.tsx
├── pages/                # Các trang chính
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardLayout.tsx
│   ├── WorkspacePage.tsx
│   ├── BoardDetailPage.tsx
│   └── NotFoundPage.tsx
├── routers/              # File định tuyến
│   └── index.tsx
├── store/                # Redux store và slices
│   ├── index.ts
│   └── slices/
│       ├── authSlice.ts
│       ├── boardsSlice.ts
│       ├── listsSlice.ts
│       ├── tasksSlice.ts
│       └── tagsSlice.ts
├── utils/                # File tiện ích
│   ├── Types.ts          # Định nghĩa types
│   └── helper.ts         # Helper functions
├── assets/               # Tài nguyên tĩnh
│   ├── images/
│   ├── fonts/
│   └── icons/
├── App.tsx               # Component chính
└── index.tsx            # Entry point
```

## Cài đặt và chạy dự án

### Bước 1: Cài đặt dependencies
```bash
npm install
```

### Bước 2: Chạy json-server (Terminal 1)
```bash
npm run json-server
```

### Bước 3: Chạy ứng dụng React (Terminal 2)
```bash
npm start
```

### Hoặc chạy cả hai cùng lúc:
```bash
npm run dev
```

## Truy cập ứng dụng

- **Frontend**: http://localhost:3000
- **API Server**: http://localhost:3001

## Tài khoản mẫu

- **Email**: john@example.com
- **Password**: password123

## Tính năng đã triển khai

### ✅ Đã hoàn thành:
- [x] **Cấu trúc dự án** theo đúng yêu cầu với Create React App
- [x] **Công nghệ bắt buộc**: React + TypeScript, Redux Toolkit, React Router, Axios, Ant Design, json-server
- [x] **Authentication**: Đăng ký/Đăng nhập với validation đầy đủ
- [x] **Dashboard Layout**: Navbar và Sidebar với routing
- [x] **Quản lý Board**: 
  - Hiển thị danh sách boards
  - Modal tạo/sửa/xóa board
  - Tính năng star/unstar board
  - Lọc boards theo Workspace/Starred/Closed
  - 4 backdrop mặc định và 6 màu mặc định
- [x] **Quản lý List**: 
  - Hiển thị danh sách lists trong board
  - Modal tạo/sửa/xóa list
  - Validation tiêu đề không bỏ trống
- [x] **Quản lý Task**: 
  - Hiển thị tasks trong từng list
  - Modal tạo/sửa/xóa task
  - Calendar picker cho due date
  - Đánh dấu complete/pending
  - Di chuyển task giữa các list
  - Hiển thị tags với màu sắc
- [x] **Filter & Search**: 
  - Lọc theo trạng thái (pending/complete)
  - Lọc theo due date (quá hạn/sắp đến hạn)
  - Tìm kiếm theo tiêu đề và mô tả
- [x] **Redux Integration**: 
  - createAsyncThunk cho tất cả API calls
  - State management đồng bộ với json-server
  - Error handling và loading states
- [x] **UI/UX**: 
  - Ant Design với theme tiếng Việt
  - Responsive design
  - Loading states và error messages
  - Visual indicators (overdue tasks, completed tasks)

### 🔄 Tính năng nâng cao có thể thêm:
- [ ] Drag & Drop cho tasks
- [ ] Real-time collaboration
- [ ] File attachments
- [ ] Notifications
- [ ] Export/Import data
- [ ] Dark mode

## API Endpoints

### Users
- `GET /users` - Lấy danh sách users
- `POST /users` - Tạo user mới
- `GET /users/:id` - Lấy user theo ID

### Boards
- `GET /boards` - Lấy danh sách boards
- `POST /boards` - Tạo board mới
- `PATCH /boards/:id` - Cập nhật board
- `DELETE /boards/:id` - Xóa board

### Lists
- `GET /lists` - Lấy danh sách lists
- `POST /lists` - Tạo list mới
- `PATCH /lists/:id` - Cập nhật list
- `DELETE /lists/:id` - Xóa list

### Tasks
- `GET /tasks` - Lấy danh sách tasks
- `POST /tasks` - Tạo task mới
- `PATCH /tasks/:id` - Cập nhật task
- `DELETE /tasks/:id` - Xóa task

### Tags
- `GET /tags` - Lấy danh sách tags
- `POST /tags` - Tạo tag mới
- `PATCH /tags/:id` - Cập nhật tag
- `DELETE /tags/:id` - Xóa tag

## Validation Rules

### Đăng ký:
- Email: Không được để trống, phải đúng định dạng
- Username: Tối thiểu 3 ký tự
- Password: Tối thiểu 8 ký tự, có ít nhất 1 chữ thường, 1 chữ hoa, 1 số và 1 ký tự đặc biệt
- Confirm Password: Phải khớp với password

### Đăng nhập:
- Email: Không được để trống
- Password: Không được để trống

### Board:
- Title: Không được để trống
- Backdrop: Mặc định nếu không chọn

### List:
- Title: Không được để trống

### Task:
- Title: Không được để trống

## Lưu ý quan trọng

- Dự án sử dụng **Create React App** thay vì Vite để đúng với yêu cầu
- Token được lưu trong localStorage với giá trị là user ID
- Tất cả API calls đều được handle qua Redux Toolkit với createAsyncThunk
- UI sử dụng Ant Design với theme tiếng Việt
- Database mẫu có sẵn trong file `db.json`
- Cấu trúc thư mục tuân thủ đúng yêu cầu của đề tài

## Troubleshooting

### Lỗi "Cannot find module":
```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
```

### Lỗi json-server:
```bash
# Cài đặt json-server globally
npm install -g json-server
```

### Lỗi TypeScript:
```bash
# Kiểm tra tsconfig.json
# Đảm bảo đã cài đặt @types/react và @types/react-dom
npm install --save-dev @types/react @types/react-dom
```
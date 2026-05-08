# Lộ Trình Phát Triển — Ryder ERP Frontend

Lộ trình phát triển frontend Angular 21, đồng bộ với [MIGRATION_PLAN.md](../../MIGRATION_PLAN.md) backend.

---

## Tổng quan

Frontend được xây dựng song song với backend. Mỗi phase backend có phase FE tương ứng.

| Phase | Backend | Frontend | Thời gian |
|-------|---------|----------|-----------|
| FP0 | Scaffold git submodules | Scaffold Angular workspace + tài liệu | Tuần 1 |
| FP1 | Bump .NET 10 | Cài đặt dependencies, chạy được app skeleton | Tuần 1 |
| FP2 | Vá bảo mật backend | **Login page** + Auth flow + Layout | Tuần 2 |
| FP3 | Backend BuildingBlocks | **User Management** CRUD + Role/Permission | Tuần 2-3 |
| FP4 | Backend Clean Arch AD | Dashboard + Admin Config UI | Tuần 3-4 |
| FP5 | Backend Auth Server | Hoàn thiện auth flow, error handling | Tuần 4-5 |
| FP6 | Backend Gateway + Tracing | **HR Module** UI | Tuần 6-7 |
| FP7 | Backend Event-driven | Files UI + Notification view | Tuần 7-8 |
| FP8 | Backend Hardening | Polish UI, responsive, dark mode, i18n | Tuần 8-9 |

---

## FP0 — Scaffold (Tuần 1)

### Mục tiêu
Tạo workspace, cài đặt dependencies, viết tài liệu kịch bản.

### Tasks
- [ ] Tạo Angular workspace (`ng new ryder-frontend`)
- [ ] Cài đặt dependencies: `@angular/material`, `@angular/cdk`, `angular-oauth2-oidc`
- [ ] Cấu hình Material theme (`indigo-pink`)
- [ ] Cấu hình ESLint + Prettier
- [ ] Tạo cây thư mục: `core/`, `layout/`, `pages/`, `shared/`
- [ ] Viết 7 file .md tài liệu

### Deliverables
- Angular app chạy được ở `localhost:4200`
- 7 file .md hoàn chỉnh
- `.editorconfig`, `.prettierrc`, `eslint.config.mjs`

---

## FP1 — App Skeleton (Tuần 1)

### Mục tiêu
Chạy được app với layout cơ bản, routing, auth guard.

### Tasks
- [ ] `app.config.ts` — providers: `provideHttpClient()`, `provideRouter()`, `provideAnimations()`, `provideOAuthClient()`
- [ ] `app.routes.ts` — định nghĩa routes (login, auth/callback, protected với layout)
- [ ] `app.component.ts` — chỉ `<router-outlet>`
- [ ] `CoreModule` — `ApiHelper`, `IBaseResponse`, `IApiRequestOptions`
- [ ] `AuthService` — wrap `OAuthService`
- [ ] `AuthGuard` — functional guard
- [ ] `HttpAuthInterceptor` — functional interceptor
- [ ] `AppLayoutComponent` — `mat-sidenav-container` + `<router-outlet>`
- [ ] `HeaderComponent` — `mat-toolbar` skeleton
- [ ] `SidebarComponent` — `mat-nav-list` skeleton

### Deliverables
- App hiển thị layout trống (sidebar + header)
- `/login` redirect đến Identity Server
- `/auth/callback` xử lý callback
- Guard chặn truy cập khi chưa login

---

## FP2 — Login + Auth Flow (Tuần 2)

### Mục tiêu
Hoàn thiện luồng login/logout, layout có user menu.

### Tasks
- [ ] `LoginPageComponent` — hiển thị loading + trigger redirect
- [ ] `AuthCallbackPageComponent` — xử lý `tryLoginCodeFlow()`
- [ ] `AuthService` hoàn chỉnh: `login()`, `logout()`, `getCurrentUser()`, `isAuthenticated$`
- [ ] `TokenService` — token storage logic
- [ ] `HttpErrorInterceptor` — 401 redirect login, 403 forbidden
- [ ] `HeaderComponent` — hiển thị tên user, avatar, menu dropdown (logout)
- [ ] `SidebarComponent` — load menu từ route config
- [ ] Test flow: login → redirect identity → callback → vào app

### Deliverables
- Login/logout hoạt động end-to-end
- User info hiển thị trên header
- Token tự động refresh
- Multi-tab logout sync

---

## FP3 — User Management (Tuần 2-3)

### Mục tiêu
CRUD User, gán/xóa Role, phân trang, filter.

### Tasks
- [ ] `IUserDto`, `IRoleDto`, `IPermissionDto` interfaces
- [ ] `UserService` — getList, getById, create, update, delete
- [ ] `RoleService` — getList
- [ ] `UserListPageComponent` — `mat-table` + `mat-paginator` + `mat-sort`
- [ ] `UserFilterComponent` — search, role filter, status filter
- [ ] `UserDetailPageComponent` — hiển thị thông tin user + danh sách role
- [ ] `UserFormComponent` — Reactive Form (username, email, fullName, password, isActive)
- [ ] `UserCreateEditPageComponent` — wrap `UserFormComponent`
- [ ] `RoleAssignmentComponent` — `mat-chip` + `mat-autocomplete`
- [ ] `ConfirmDialogComponent` — reusable dialog xác nhận xóa
- [ ] `EmptyStateComponent` — hiển thị khi danh sách trống
- [ ] `PermissionGuard` — check permission trước khi vào route
- [ ] `PermissionDirective` — `*hasPermission="'user:write'"` ẩn/hiện nút

### Deliverables
- Danh sách user có pagination, sort, filter
- Tạo mới / chỉnh sửa user với form validation
- Xóa user với confirm dialog
- Gán / xóa role cho user
- Permission-based UI (ẩn nút nếu không có quyền)

---

## FP4 — Dashboard + Admin Config (Tuần 3-4)

### Mục tiêu
Dashboard sơ bộ, Admin config UI (feature flags, lookup tables).

### Tasks
- [ ] `DashboardPageComponent` — skeleton với 4 card thống kê
- [ ] `FeatureFlagListPageComponent` — danh sách feature flags
- [ ] `LookupTablePageComponent` — CRUD lookup values

### Deliverables
- Dashboard hiển thị số liệu cơ bản
- Admin config giao diện quản lý feature flags + lookup

---

## FP5 — Auth Flow Polish (Tuần 4-5)

### Mục tiêu
Hoàn thiện auth UX, error handling, loading states.

### Tasks
- [ ] Refresh token rotation UX (không gián đoạn)
- [ ] Session expiry warning (modal 2 phút trước khi hết hạn)
- [ ] Login page với branding Ryder
- [ ] Error handling toàn diện (network error, timeout, server error)
- [ ] Loading skeleton (mat-skeleton-loader)

### Deliverables
- Auth flow mượt mà, không mất session đột ngột
- Error message rõ ràng cho từng loại lỗi

---

## FP6 — HR Module (Tuần 6-7)

### Mục tiêu
UI quản lý nhân sự: danh sách nhân viên, phòng ban, chức danh.

### Tasks
- [ ] `EmployeeListPageComponent` — mat-table danh sách nhân viên
- [ ] `EmployeeDetailPageComponent` — thông tin chi tiết + hợp đồng + file đính kèm
- [ ] `EmployeeFormComponent` — form thêm/sửa nhân viên
- [ ] `DepartmentTreeComponent` — sơ đồ phòng ban (mat-tree)
- [ ] `TitleManagementComponent` — quản lý chức danh

### Deliverables
- CRUD nhân viên
- Sơ đồ tổ chức dạng cây
- Quản lý chức danh

---

## FP7 — Files + Notifications UI (Tuần 7-8)

### Mục tiêu
UI quản lý file đính kèm, notification center.

### Tasks
- [ ] `FileUploadComponent` — drag-drop upload + progress bar
- [ ] `FileListComponent` — danh sách file theo module/owner
- [ ] `FilePreviewComponent` — preview ảnh/PDF
- [ ] `NotificationListComponent` — danh sách notification
- [ ] `NotificationBellComponent` — badge số lượng notification mới

### Deliverables
- Upload/download file với progress
- Notification real-time (polling hoặc SSE)

---

## FP8 — Polish & Hardening (Tuần 8-9)

### Mục tiêu
Responsive, dark mode, i18n (tiếng Việt + tiếng Anh), performance.

### Tasks
- [ ] Responsive layout (mobile sidebar collapse)
- [ ] Dark mode toggle + `[data-theme="dark"]`
- [ ] i18n cơ bản (tiếng Việt mặc định, tiếng Anh optional)
- [ ] Virtual scrolling cho bảng lớn
- [ ] Lazy loading ảnh (`NgOptimizedImage`)
- [ ] Bundle size audit (`source-map-explorer`)
- [ ] Accessible (WCAG AA): focus management, ARIA labels, color contrast
- [ ] E2E test với Playwright: login → CRUD user → logout

### Deliverables
- App responsive trên mobile
- Dark mode hoạt động
- Bundle size <500KB gzipped (không tính vendor)
- Accessibility pass WCAG AA

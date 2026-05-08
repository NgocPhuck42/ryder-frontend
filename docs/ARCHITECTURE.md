# Kiến Trúc Tổng Quan — Ryder ERP Frontend

Tài liệu mô tả kiến trúc tổng thể, luồng authentication, và các quyết định thiết kế cho frontend Angular 21.

---

## 1. Tổng quan hệ thống

```
┌──────────────────────────────────────────────────────────────────┐
│                         Browser                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              Ryder Frontend (Angular 21)                    │  │
│  │  localhost:4200                                             │  │
│  │                                                             │  │
│  │  ┌──────────┐  ┌──────────────┐  ┌──────────────────────┐  │  │
│  │  │  Login   │  │   Dashboard  │  │  User Management     │  │  │
│  │  │  Page    │  │   Page       │  │  (list/detail/form)  │  │  │
│  │  └──────────┘  └──────────────┘  └──────────────────────┘  │  │
│  │        │               │                    │               │  │
│  │        └───────────────┴────────────────────┘               │  │
│  │                        │                                     │  │
│  │              ┌─────────┴──────────┐                          │  │
│  │              │    ApiHelper       │  ← HTTP layer            │  │
│  │              │  (Auth Interceptor)│                          │  │
│  │              └─────────┬──────────┘                          │  │
│  └────────────────────────┼─────────────────────────────────────┘  │
│                           │ HTTP                                   │
└───────────────────────────┼────────────────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              │    Ryder.Gateway (YARP)   │
              │    localhost:5000          │
              └─────────────┬─────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ Identity.Api │   │  Admin.Api   │   │    HR.Api    │
│ :5201        │   │  :5202       │   │   :5301      │
└──────────────┘   └──────────────┘   └──────────────┘
```

## 2. Authentication Flow (OAuth2 Auth Code + PKCE)

Theo [ADR-0006](../../docs/ADR/0006-spa-auth-code-pkce.md).

### 2.1 Sequence diagram

```
User            Angular App              Identity Server
 │                   │                        │
 │  Truy cập app     │                        │
 │──────────────────>│                        │
 │                   │ AuthGuard check        │
 │                   │ → no valid token       │
 │                   │                        │
 │                   │ initCodeFlow()         │
 │                   │───────────────────────>│
 │                   │ GET /connect/authorize  │
 │                   │  ?client_id=ryder-spa  │
 │                   │  &code_challenge=...   │
 │                   │  &code_challenge_      │
 │                   │   method=S256          │
 │                   │                        │
 │  ← Redirect 302   │                        │
 │<──────────────────│                        │
 │                   │                        │
 │  Hiển thị form    │                        │
 │  login của        │                        │
 │  Identity Server  │                        │
 │───────────────────────────────────────────>│
 │                   │                        │
 │  Nhập user/pass   │                        │
 │───────────────────────────────────────────>│
 │                   │                        │
 │                   │  Redirect (302)        │
 │                   │<───────────────────────│
 │                   │  /auth/callback        │
 │                   │  ?code=xxx&state=yyy   │
 │                   │                        │
 │                   │ POST /connect/token    │
 │                   │  code + code_verifier  │
 │                   │───────────────────────>│
 │                   │                        │
 │                   │ {access_token,         │
 │                   │  refresh_token,        │
 │                   │  id_token}             │
 │                   │<───────────────────────│
 │                   │                        │
 │  Redirect về       │                        │
 │  trang chính      │                        │
 │<──────────────────│                        │
```

### 2.2 Token storage

| Token | Vị trí | Lý do |
|-------|--------|-------|
| `access_token` | In-memory (biến trong AuthService) | Mất khi reload tab → an toàn. Reload sẽ silent refresh. |
| `refresh_token` | `sessionStorage` | Xóa khi đóng tab. |
| `id_token` | In-memory | Chỉ dùng hiển thị tên user. |

**Không bao giờ** lưu access/refresh token trong `localStorage`.

### 2.3 Silent refresh

Khi access_token sắp hết hạn (còn <25% lifetime):
1. `angular-oauth2-oidc` tự động gọi `/connect/token` với `grant_type=refresh_token`
2. Identity trả access_token mới + refresh_token mới (rotation)
3. Token cũ bị revoke

### 2.4 Multi-tab

- Tab 1 login → token lưu sessionStorage
- Tab 2 mở → không có token → silent refresh qua iframe (hoặc cần login)
- Logout tab 1 → `BroadcastChannel` sync logout sang tab 2

### 2.5 Component trách nhiệm

| Component | Vai trò |
|-----------|---------|
| `AuthService` | Wrap `OAuthService`, expose `login()`, `logout()`, `isAuthenticated$`, `getAccessToken()` |
| `TokenService` | Quản lý storage: in-memory access_token, sessionStorage refresh_token |
| `AuthGuard` (`auth.guard.ts`) | CanActivateFn — check `hasValidAccessToken()`, nếu không → `initCodeFlow()` |
| `PermissionGuard` (`permission.guard.ts`) | CanActivateFn — check permission từ JWT claim |
| `HttpAuthInterceptor` | HttpInterceptorFn — attach `Authorization: Bearer <token>` |
| `LoginPageComponent` | Trang trung gian — hiển thị loading khi redirect đến Identity |
| `AuthCallbackPageComponent` | Xử lý callback `/auth/callback` → `tryLoginCodeFlow()` |

## 3. Layout Architecture

### 3.1 Shell layout

```
+------------------------------------------------------------------+
|  mat-toolbar                                                     |
|  [☰] [Logo Ryder ERP]           [Search] [Notification] [Avatar] |
+--------+---------------------------------------------------------+
| Side-  |                                                         |
| bar    |              <router-outlet>                            |
|        |                                                         |
|  Dash- |         Nội dung trang được chọn                        |
|  board |                                                         |
|        |                                                         |
|  User  |                                                         |
|  Mgmt  |                                                         |
|        |                                                         |
+--------+---------------------------------------------------------+
```

### 3.2 Component tree

```
AppComponent
└── router-outlet
    ├── LoginPageComponent          ← /login (no layout)
    ├── AuthCallbackPageComponent   ← /auth/callback (no layout)
    └── AppLayoutComponent          ← protected routes wrapper
        ├── HeaderComponent         ← mat-toolbar
        ├── SidebarComponent        ← mat-nav-list trong mat-sidenav
        └── router-outlet           ← nội dung feature pages
            ├── DashboardPageComponent    ← /dashboard
            ├── UserListPageComponent     ← /user-management
            ├── UserDetailPageComponent   ← /user-management/:id
            └── UserCreateEditPageComponent ← /user-management/create | /:id/edit
```

### 3.3 Route config

```typescript
// app.routes.ts
export const routes: Routes = [
  // Public routes (không cần layout)
  { path: 'login', component: LoginPageComponent },
  { path: 'auth/callback', component: AuthCallbackPageComponent },

  // Protected routes (cần auth + layout)
  {
    path: '',
    canActivate: [authGuard],
    component: AppLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardPageComponent },
      {
        path: 'user-management',
        loadChildren: () => import('./pages/user-management/user-management.routes')
          .then(m => m.userManagementRoutes),
      },
    ],
  },
];
```

## 4. State Management

- **Local state:** Angular Signals (`signal()`, `computed()`)
- **Server state:** Service + Promise pattern (không dùng NgRx trong phase này vì 1 dev)
- **Auth state:** `OAuthService.events` + `isAuthenticated$` Observable
- **Không dùng** `mutate()` trên signal — dùng `update()` hoặc `set()`

## 5. Routing Convention

| Pattern | Ví dụ | Purpose |
|---------|-------|---------|
| `/<feature>` (list) | `/user-management` | Danh sách |
| `/<feature>/create` | `/user-management/create` | Tạo mới |
| `/<feature>/:id` | `/user-management/abc-123` | Xem chi tiết |
| `/<feature>/:id/edit` | `/user-management/abc-123/edit` | Chỉnh sửa |

## 6. Environment Config

```typescript
// environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000',       // Gateway
  identityUrl: 'http://localhost:5000',  // Qua Gateway (forward /connect/*)
  authIssuer: 'http://localhost:5000',
};
```

# Cấu Trúc Thư Mục — Ryder ERP Frontend

Dự án Angular 21 standalone, signal-first, dùng **Angular Material** + **OAuth2 Auth Code + PKCE**.

---

## Cây thư mục

```
frontend/
├── angular.json                     ← Angular CLI workspace config
├── package.json                     ← Dependencies & scripts
├── tsconfig.json                    ← Root TS config
├── tsconfig.app.json                ← App-specific TS config
├── eslint.config.mjs                ← ESLint flat config
├── .editorconfig                    ← Editor settings
├── .prettierrc                      ← Prettier config
├── .gitignore
│
├── CLAUDE.md                        ← Quy ước cho AI agent
├── FOLDER_STRUCTURE.md              ← File này
├── README.md                        ← Setup & run guide
│
├── docs/
│   ├── ARCHITECTURE.md              ← Kiến trúc tổng quan
│   ├── API_CONVENTION.md            ← Quy ước gọi API
│   ├── COMPONENT_PATTERNS.md        ← Pattern cho page, form, table
│   └── ROADMAP.md                   ← Lộ trình phát triển
│
├── public/
│   └── favicon.ico
│
└── src/
    ├── main.ts                       ← Entry point
    ├── index.html                    ← HTML template
    ├── styles.scss                   ← Global styles + Material theme
    │
    ├── environments/
    │   ├── environment.ts            ← Dev config
    │   └── environment.production.ts ← Prod config
    │
    └── app/
        ├── app.config.ts             ← ApplicationConfig (providers)
        ├── app.routes.ts             ← Root routes (lazy load)
        ├── app.component.ts          ← Root component <router-outlet>
        │
        ├── core/                     ← Singleton: services, guards, interceptors
        │   ├── auth/
        │   │   ├── auth.service.ts         ← Wrap OAuthService
        │   │   ├── auth.config.ts          ← AuthConfig for angular-oauth2-oidc
        │   │   └── token.service.ts        ← Token storage (in-memory + sessionStorage)
        │   ├── http/
        │   │   ├── api-helper.service.ts   ← Promise-based HTTP wrapper
        │   │   ├── http-auth.interceptor.ts← Attach Bearer token
        │   │   └── http-error.interceptor.ts← Error handling + notification
        │   ├── guards/
        │   │   ├── auth.guard.ts           ← CanActivateFn — check valid token
        │   │   └── permission.guard.ts     ← CanActivateFn — check permission claim
        │   ├── services/
        │   │   ├── user.service.ts         ← User CRUD
        │   │   ├── role.service.ts         ← Role CRUD
        │   │   └── permission.service.ts   ← Permission check từ JWT claim
        │   ├── models/
        │   │   ├── base-response.interface.ts  ← IBaseResponse<T>
        │   │   ├── paged-list.interface.ts      ← IPagedList<T>
        │   │   └── api-request-options.interface.ts ← IApiRequestOptions
        │   └── tokens/
        │       └── app-config.token.ts      ← APP_CONFIG InjectionToken
        │
        ├── layout/                   ← Shell layout
        │   ├── app-layout/
        │   │   ├── app-layout.component.ts      ← mat-sidenav-container chính
        │   │   ├── app-layout.component.html
        │   │   └── app-layout.component.scss
        │   ├── header/
        │   │   ├── header.component.ts          ← mat-toolbar: logo + user menu
        │   │   ├── header.component.html
        │   │   └── header.component.scss
        │   └── sidebar/
        │       ├── sidebar.component.ts         ← mat-nav-list: menu items
        │       ├── sidebar.component.html
        │       └── sidebar.component.scss
        │
        ├── pages/                    ← Feature pages (lazy loaded)
        │   ├── login/
        │   │   ├── login.page.ts              ← Redirect trigger
        │   │   ├── auth-callback.page.ts      ← Xử lý OAuth2 callback
        │   │   └── login.routes.ts
        │   ├── dashboard/
        │   │   ├── dashboard.page.ts          ← Dashboard (skeleton)
        │   │   └── dashboard.routes.ts
        │   └── user-management/               ← Module quản lý user
        │       ├── pages/
        │       │   ├── user-list/
        │       │   │   ├── user-list.page.ts
        │       │   │   ├── user-list.page.html
        │       │   │   └── user-list.page.scss
        │       │   ├── user-detail/
        │       │   │   ├── user-detail.page.ts
        │       │   │   ├── user-detail.page.html
        │       │   │   └── user-detail.page.scss
        │       │   └── user-create-edit/
        │       │       ├── user-create-edit.page.ts
        │       │       ├── user-create-edit.page.html
        │       │       └── user-create-edit.page.scss
        │       ├── components/
        │       │   ├── user-form/
        │       │   │   ├── user-form.component.ts
        │       │   │   ├── user-form.component.html
        │       │   │   └── user-form.component.scss
        │       │   ├── role-assignment/
        │       │   │   ├── role-assignment.component.ts
        │       │   │   ├── role-assignment.component.html
        │       │   │   └── role-assignment.component.scss
        │       │   └── user-filter/
        │       │       ├── user-filter.component.ts
        │       │       ├── user-filter.component.html
        │       │       └── user-filter.component.scss
        │       ├── models/
        │       │   └── user.interface.ts       ← UserDto, RoleDto
        │       └── user-management.routes.ts   ← Lazy-loaded routes
        │
        └── shared/                   ← Dùng chung giữa các page
            ├── components/
            │   ├── confirm-dialog/
            │   │   ├── confirm-dialog.component.ts
            │   │   └── confirm-dialog.component.html
            │   └── empty-state/
            │       ├── empty-state.component.ts
            │       └── empty-state.component.html
            ├── pipes/
            │   └── date-format.pipe.ts
            └── directives/
                └── permission.directive.ts     ← *hasPermission="'user:write'"
```

---

## Quy ước đặt tên file

Tất cả file dùng **kebab-case**.

| Loại | Pattern | Ví dụ |
|------|---------|-------|
| Page component | `*.page.ts` | `user-list.page.ts` |
| UI component | `*.component.ts` | `user-form.component.ts` |
| Service | `*.service.ts` | `auth.service.ts` |
| Guard | `*.guard.ts` | `auth.guard.ts` |
| Interceptor | `*.interceptor.ts` | `http-auth.interceptor.ts` |
| Pipe | `*.pipe.ts` | `date-format.pipe.ts` |
| Directive | `*.directive.ts` | `permission.directive.ts` |
| Interface / DTO | `*.interface.ts` | `user.interface.ts` |
| Constant / Config | `*.config.ts` / `*.constant.ts` | `auth.config.ts` |
| Routes | `*.routes.ts` | `user-management.routes.ts` |
| Token (DI) | `*.token.ts` | `app-config.token.ts` |

### Class naming

| Loại | Convention | Ví dụ |
|------|-----------|-------|
| Component class | `PascalCase` + `Component` | `UserListPageComponent` |
| Service class | `PascalCase` + `Service` | `AuthService` |
| Interface | `I` prefix + `PascalCase` | `IBaseResponse<T>`, `IUserDto` |
| Type alias | `PascalCase` | `PermissionScope` |
| Enum | `PascalCase` | `UserStatus` |
| Guard function | `camelCase` + `Guard` | `authGuard` |
| Interceptor function | `camelCase` + `Interceptor` | `httpAuthInterceptor` |

---

## Quy tắc import

1. Import từ `@angular/*` trước → RxJS → thư viện ngoài → `./core` → `./shared` → local
2. Không dùng relative path vượt quá 2 cấp `../..` — nếu có, xem xét đưa vào `core/` hoặc `shared/`
3. Page feature chỉ import từ `core/`, `shared/`, và local của chính nó
4. Không import trực tiếp giữa các feature module (ví dụ: `user-management` không import từ `dashboard`)

---

## Quy tắc dependency

```
pages → core (services, models, guards)
pages → shared (components, pipes, directives)
pages → layout (chỉ app.routes.ts bọc layout)
core → (KHÔNG import ai ngoài Angular + thư viện)
shared → (KHÔNG import core hay pages)
layout → core, shared
```

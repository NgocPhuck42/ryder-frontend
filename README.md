# Ryder ERP — Frontend

Angular 21 SPA cho **Ryder ERP** — hệ thống quản trị nội bộ.

## Stack

- **Angular 21** — standalone, signal-first, zoneless
- **Angular Material** — UI components (MIT, miễn phí)
- **`angular-oauth2-oidc`** v18+ — OAuth2 Auth Code + PKCE
- **Reactive Forms** — form handling
- **ESLint + Prettier** — code quality

## Yêu cầu

- Node.js 22.x LTS
- npm 10+

## Cài đặt

```bash
cd frontend
npm install
```

## Chạy local

```bash
# Development server (port 4200)
npm start

# Hoặc:
ng serve
```

Ứng dụng chạy tại `http://localhost:4200`.

**Lưu ý:** Auth flow yêu cầu Identity Server đang chạy. Đảm bảo `docker compose up -d` từ `deploy/` đã chạy.

## Build

```bash
# Development build
npm run build

# Production build
ng build --configuration production
```

Output tại `dist/ryder-frontend/`.

## Cấu trúc dự án

Xem [FOLDER_STRUCTURE.md](./FOLDER_STRUCTURE.md) để biết cây thư mục chi tiết.

## Tài liệu

| File | Nội dung |
|------|----------|
| [CLAUDE.md](./CLAUDE.md) | Quy ước code cho AI agent |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Kiến trúc tổng quan, auth flow |
| [docs/API_CONVENTION.md](./docs/API_CONVENTION.md) | Quy ước gọi API, mapping C#→TS |
| [docs/COMPONENT_PATTERNS.md](./docs/COMPONENT_PATTERNS.md) | Pattern page, form, table, dialog |
| [docs/ROADMAP.md](./docs/ROADMAP.md) | Lộ trình phát triển |
| [FOLDER_STRUCTURE.md](./FOLDER_STRUCTURE.md) | Cây thư mục, quy ước naming |

## Backend dependency

Frontend gọi API qua **Gateway YARP** (`http://localhost:5000`):

```
Browser → Gateway (YARP) → Identity / Admin / HR / Files / Logs
```

Đảm bảo backend services đang chạy trước khi test frontend.

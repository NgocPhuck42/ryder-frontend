# Quy Ước Gọi API — Ryder ERP Frontend

Quy ước chuẩn cho việc tạo Angular service gọi REST API từ backend .NET 10.

---

## 1. HTTP Layer

### ApiHelper (bắt buộc)

Tất cả HTTP request **phải** đi qua `ApiHelper` — không dùng `HttpClient` trực tiếp.

```typescript
// core/http/api-helper.service.ts
@Injectable({ providedIn: 'root' })
export class ApiHelper {
  private http = inject(HttpClient);

  get<T>(params: {
    path: string;
    data?: Record<string, unknown>;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>>;

  post<T>(params: {
    path: string;
    data?: unknown;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>>;

  put<T>(params: {
    path: string;
    data?: unknown;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>>;

  delete<T>(params: {
    path: string;
    data?: unknown;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>>;
}
```

### IBaseResponse<T>

Mọi API response từ backend đều có format:

```typescript
interface IBaseResponse<T> {
  succeeded: boolean;     // true = thành công
  data: T;                // Payload (có thể null nếu failed)
  statusCode: number;     // HTTP status
  message: string;        // Thông báo (có thể là lỗi)
  errors?: string[];      // Danh sách lỗi validation
}
```

### IApiRequestOptions

```typescript
interface IApiRequestOptions {
  skipAuth?: boolean;                            // Bỏ qua auth header (login, public API)
  headers?: Record<string, string>;              // Custom headers
  loadingFn?: (loading: boolean) => void;        // Hook loading spinner
}
```

### IPagedList<T>

Response cho API có phân trang:

```typescript
interface IPagedList<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

---

## 2. Service Pattern chuẩn

```typescript
import { Injectable, inject } from '@angular/core';
import { ApiHelper, IBaseResponse } from '../../core/http/api-helper.service';
import { IUserDto } from '../models/user.interface';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = inject(ApiHelper);

  private basePath = '/api/v1/users';

  getList(params?: Record<string, unknown>): Promise<IBaseResponse<IPagedList<IUserDto>>> {
    return this.api.get({ path: this.basePath, data: params });
  }

  getById(id: string): Promise<IBaseResponse<IUserDto>> {
    return this.api.get({ path: `${this.basePath}/${id}` });
  }

  create(data: CreateUserRequest): Promise<IBaseResponse<IUserDto>> {
    return this.api.post({ path: this.basePath, data });
  }

  update(id: string, data: UpdateUserRequest): Promise<IBaseResponse<IUserDto>> {
    return this.api.put({ path: `${this.basePath}/${id}`, data });
  }

  delete(id: string): Promise<IBaseResponse<void>> {
    return this.api.delete({ path: `${this.basePath}/${id}` });
  }
}
```

---

## 3. URL Convention

| Pattern | Ví dụ |
|---------|-------|
| List | `GET /api/v1/users?page=1&pageSize=20&search=...` |
| Get by ID | `GET /api/v1/users/{id}` |
| Create | `POST /api/v1/users` |
| Update | `PUT /api/v1/users/{id}` |
| Delete | `DELETE /api/v1/users/{id}` |

Query params truyền qua `data` object trong `get()`.

---

## 4. Mapping C# → TypeScript

### Bảng mapping

| C# | TypeScript | Ghi chú |
|----|------------|---------|
| `Guid` | `string` | VD: `"3fa85f64-5717-4562-b3fc-2c963f66afa6"` |
| `DateTimeOffset` | `string` | ISO 8601: `"2024-01-15T08:30:00+07:00"` |
| `DateTime` | `string` | ISO 8601 |
| `int` | `number` | |
| `long` | `number` | JS Number an toàn đến 2^53 |
| `decimal` | `number` | Cân nhắc `string` nếu là tiền tệ chính xác cao |
| `double` | `number` | |
| `bool` | `boolean` | |
| `T?` / `T?` | `T \| null` | Dùng `?` cho optional properties |
| `List<T>` / `T[]` | `T[]` | |
| `Dictionary<K,V>` | `Record<K, V>` | |
| `enum` (string) | `enum X { A = 'A' }` | Backend bật `JsonStringEnumConverter` |

### Ví dụ: UserDto

**Backend C#:**
```csharp
public class UserDto
{
    public Guid Id { get; set; }
    public string UserName { get; set; }
    public string Email { get; set; }
    public string? FullName { get; set; }
    public bool IsActive { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public List<RoleDto> Roles { get; set; }
}
```

**Frontend TypeScript:**
```typescript
interface IUserDto {
  id: string;
  userName: string;
  email: string;
  fullName: string | null;
  isActive: boolean;
  createdAt: string;
  roles: IRoleDto[];
}
```

---

## 5. Error Handling

### Pattern trong page component

```typescript
async loadUsers() {
  this.loading.set(true);
  try {
    const res = await this.userService.getUsers(this.filterParams());
    if (res.succeeded) {
      this.users.set(res.data.items);
      this.totalCount.set(res.data.totalCount);
    } else {
      this.showError(res.message);
    }
  } catch (error) {
    this.showError('Không thể kết nối đến máy chủ');
  } finally {
    this.loading.set(false);
  }
}
```

### Global error interceptor

`HttpErrorInterceptor` bắt các lỗi network, 401 (redirect login), 403 (hiển thị forbidden), 500 (snackbar error). Các lỗi đã được xử lý trong service/page sẽ không bị interceptor bắt lại lần nữa.

---

## 6. Loading State

Pattern chuẩn: dùng `signal<boolean>` cho loading:

```typescript
loading = signal(false);
error = signal<string | null>(null);

async loadData() {
  this.loading.set(true);
  this.error.set(null);
  const res = await this.service.getData();
  if (res.succeeded) {
    this.data.set(res.data);
  } else {
    this.error.set(res.message);
  }
  this.loading.set(false);
}
```

Template:
```html
@if (loading()) {
  <mat-spinner diameter="40"></mat-spinner>
} @else if (error()) {
  <div class="error-message">{{ error() }}</div>
} @else {
  <!-- content -->
}
```

---

## 7. Checklist tạo service mới

- [ ] Dùng `ApiHelper`, không `HttpClient`
- [ ] Return type là `Promise<IBaseResponse<T>>`
- [ ] `@Injectable({ providedIn: 'root' })`
- [ ] `inject(ApiHelper)` thay constructor
- [ ] Method name khớp HTTP verb: `getList()`, `getById()`, `create()`, `update()`, `delete()`
- [ ] Path có `/api/v1/` prefix
- [ ] Query params qua `data` object trong method `get()`
- [ ] Interface DTO map đúng C# naming (PascalCase từ JSON → camelCase trong TS tùy serializer backend)

# CLAUDE.md — Ryder ERP Frontend

Tài liệu quy ước cho AI agent khi sinh code Angular cho dự án này.

---

## Tổng quan

- **Angular 21** — standalone components (mặc định, không khai báo `standalone: true`)
- **Angular Material** — UI component library (`@angular/material`, `@angular/cdk`)
- **OAuth2 Auth Code + PKCE** — `angular-oauth2-oidc` v18+
- **Signal-first** — dùng `input()`, `output()`, `signal()`, `computed()` thay decorator
- **Reactive Forms** — không dùng template-driven forms
- **Zoneless** — mặc định Angular 21, không cần `NgZone` trong hầu hết code

---

## Nguyên tắc Angular (bắt buộc)

### Components
- Tất cả component là standalone (mặc định từ Angular 19+), **không** khai báo `standalone: true`
- Dùng `inject()` thay constructor injection
- Dùng `input()` / `output()` thay `@Input()` / `@Output()`
- Dùng `computed()` cho derived state
- Luôn đặt `changeDetection: ChangeDetectionStrategy.OnPush`
- Không dùng `ngClass` và `ngStyle` — dùng `[class.xxx]` / `[style.xxx]`

### Templates
- Dùng control flow native: `@if`, `@for`, `@switch` (không `*ngIf`, `*ngFor`, `*ngSwitch`)
- Dùng `async` pipe cho Observable
- Không đặt logic phức tạp trong template

### File naming
- **Tất cả file:** kebab-case
- **Page:** `*.page.ts`
- **Component:** `*.component.ts`
- **Service:** `*.service.ts`
- **Guard function:** `*.guard.ts`
- **Interceptor function:** `*.interceptor.ts`
- **Interface:** `*.interface.ts`
- **Routes:** `*.routes.ts`

---

## Quy tắc HTTP (bắt buộc)

- **Luôn dùng `ApiHelper`** — không dùng `HttpClient` trực tiếp
- Return type luôn là `Promise<IBaseResponse<T>>`
- Check `res.succeeded` trước khi dùng `res.data`

```typescript
import { inject } from '@angular/core';
import { ApiHelper, IBaseResponse } from '../../core/http/api-helper.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = inject(ApiHelper);

  getUsers(params?: Record<string, unknown>): Promise<IBaseResponse<IPagedList<UserDto>>> {
    return this.api.get({ path: '/api/v1/users', data: params });
  }

  createUser(data: CreateUserRequest): Promise<IBaseResponse<UserDto>> {
    return this.api.post({ path: '/api/v1/users', data });
  }
}
```

---

## Quy tắc mapping C# → TypeScript

| C# | TypeScript |
|----|------------|
| `Guid` | `string` |
| `DateTimeOffset` / `DateTime` | `string` |
| `int`, `long`, `decimal`, `double` | `number` |
| `bool` | `boolean` |
| `T?` | `T \| null` |
| `List<T>` | `T[]` |
| Enum (JsonStringEnumConverter) | String enum (`X = 'X'`) |
| `Dictionary<K,V>` | `Record<K, V>` |

---

## Quy tắc Component Pattern

### Page Component (top-level route)
```typescript
@Component({
  selector: 'app-user-list-page',
  templateUrl: './user-list.page.html',
  styleUrls: ['./user-list.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListPageComponent implements OnInit {
  private userService = inject(UserService);

  users = signal<UserDto[]>([]);
  loading = signal(false);

  async ngOnInit() {
    await this.loadUsers();
  }

  private async loadUsers() {
    this.loading.set(true);
    const res = await this.userService.getUsers();
    if (res.succeeded) {
      this.users.set(res.data.items);
    }
    this.loading.set(false);
  }
}
```

### Form Component (reusable sub-form)
```typescript
@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFormComponent {
  user = input.required<IUserDto | null>();   // null = create mode
  saved = output<IUserDto>();
  cancelled = output<void>();

  form: FormGroup;
  // ...
}
```

---

## Angular Material — Quy ước

- **Form fields:** `<mat-form-field appearance="outline">`
- **Tables:** `<table mat-table [dataSource]="dataSource()">` + `MatPaginator` + `MatSort`
- **Dialogs:** `<mat-dialog-content>` + `<mat-dialog-actions align="end">`
- **Snackbar:** `MatSnackBar` cho notification success/error
- **Icons:** `mat-icon` từ Material Icons font (free)
- **Sidenav:** `<mat-sidenav-container>` + `<mat-sidenav mode="side" opened>`

### Theme
- Dùng theme built-in: `@angular/material/prebuilt-themes/indigo-pink.css`
- Có thể custom sau qua `@use '@angular/material' as mat;`

---

## Auth Flow

### Login
1. `AuthGuard` check `OAuthService.hasValidAccessToken()`
2. Nếu không → `AuthService.login()` gọi `OAuthService.initCodeFlow()`
3. User redirect đến Identity Server `/connect/authorize`
4. Sau login, Identity redirect về `/auth/callback`
5. `AuthCallbackPageComponent` gọi `OAuthService.tryLoginCodeFlow()`
6. Redirect về URL ban đầu hoặc dashboard

### Gọi API với token
- `HttpAuthInterceptor` tự động attach `Authorization: Bearer <access_token>`
- Không cần xử lý thủ công trong service

### Logout
- `AuthService.logout()` gọi `OAuthService.logOut()` → revoke token ở Identity

---

## Checklist trước khi commit

- [ ] TypeScript strict — không `any`, không warning
- [ ] Dùng `ApiHelper`, không `HttpClient` trực tiếp
- [ ] `changeDetection: ChangeDetectionStrategy.OnPush` trên mọi component
- [ ] `inject()` thay constructor DI
- [ ] `input()` / `output()` / `signal()` / `computed()` thay decorator
- [ ] `@if` / `@for` / `@switch` thay `*ngIf` / `*ngFor` / `*ngSwitch`
- [ ] Template không có logic phức tạp (>3 dòng phải extract ra method/signal)
- [ ] File kebab-case, class PascalCase, interface I-prefix
- [ ] `eslint` + `prettier` pass

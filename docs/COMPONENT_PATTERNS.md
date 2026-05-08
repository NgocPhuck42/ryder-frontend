# Component Patterns — Ryder ERP Frontend

Tài liệu mô tả các pattern chuẩn cho page, form, table, dialog, filter.

---

## 1. Page Component

### Pattern: List Page

```typescript
@Component({
  selector: 'app-user-list-page',
  templateUrl: './user-list.page.html',
  styleUrls: ['./user-list.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListPageComponent implements OnInit {
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  // State
  users = signal<IUserDto[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  // Pagination
  pageIndex = signal(0);
  pageSize = signal(20);
  totalCount = signal(0);

  // Filter
  searchText = signal('');
  roleFilter = signal<string | null>(null);
  statusFilter = signal<'all' | 'active' | 'inactive'>('all');

  // Computed
  filterParams = computed(() => ({
    page: this.pageIndex() + 1,
    pageSize: this.pageSize(),
    search: this.searchText() || undefined,
    role: this.roleFilter() || undefined,
    isActive: this.statusFilter() === 'all' ? undefined : this.statusFilter() === 'active',
  }));

  async ngOnInit(): Promise<void> {
    await this.loadUsers();
  }

  async onPageChange(event: PageEvent): Promise<void> {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    await this.loadUsers();
  }

  async onSearch(text: string): Promise<void> {
    this.searchText.set(text);
    this.pageIndex.set(0);
    await this.loadUsers();
  }

  onNavigateToDetail(userId: string): void {
    this.router.navigate(['/user-management', userId]);
  }

  onNavigateToCreate(): void {
    this.router.navigate(['/user-management', 'create']);
  }

  async onDelete(user: IUserDto): Promise<void> {
    const confirmed = await this.showConfirmDialog(
      `Xóa người dùng`,
      `Bạn có chắc muốn xóa "${user.fullName ?? user.userName}"?`
    );
    if (!confirmed) return;

    const res = await this.userService.delete(user.id);
    if (res.succeeded) {
      this.snackBar.open('Đã xóa người dùng', 'Đóng', { duration: 3000 });
      await this.loadUsers();
    } else {
      this.snackBar.open(res.message, 'Đóng', { duration: 5000 });
    }
  }

  private async loadUsers(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    const res = await this.userService.getList(this.filterParams());
    if (res.succeeded) {
      this.users.set(res.data.items);
      this.totalCount.set(res.data.totalCount);
    } else {
      this.error.set(res.message);
    }
    this.loading.set(false);
  }

  private showConfirmDialog(title: string, message: string): Promise<boolean> {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { title, message },
    });
    return firstValueFrom(
      dialogRef.afterClosed().pipe(map(result => result === true))
    );
  }
}
```

### Pattern: Detail Page

```typescript
@Component({
  selector: 'app-user-detail-page',
  templateUrl: './user-detail.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDetailPageComponent implements OnInit {
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);

  user = signal<IUserDto | null>(null);
  loading = signal(false);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.loading.set(true);
    const res = await this.userService.getById(id);
    if (res.succeeded) {
      this.user.set(res.data);
    }
    this.loading.set(false);
  }
}
```

### Template Pattern: List Page

```html
<div class="page-container">
  <!-- Header -->
  <div class="page-header">
    <h1>Quản lý người dùng</h1>
    <button mat-flat-button color="primary" (click)="onNavigateToCreate()">
      <mat-icon>add</mat-icon>
      Thêm người dùng
    </button>
  </div>

  <!-- Filter -->
  <app-user-filter
    [searchText]="searchText()"
    [roleFilter]="roleFilter()"
    [statusFilter]="statusFilter()"
    (searchChange)="onSearch($event)"
    (roleChange)="onRoleFilter($event)"
    (statusChange)="onStatusFilter($event)"
  ></app-user-filter>

  <!-- Content -->
  @if (loading()) {
    <div class="loading-container">
      <mat-spinner diameter="40"></mat-spinner>
    </div>
  } @else if (error()) {
    <div class="error-container">
      <mat-icon color="warn">error</mat-icon>
      <p>{{ error() }}</p>
      <button mat-button (click)="loadUsers()">Thử lại</button>
    </div>
  } @else if (users().length === 0) {
    <app-empty-state
      icon="people"
      title="Chưa có người dùng nào"
      description="Nhấn nút Thêm người dùng để tạo mới."
    ></app-empty-state>
  } @else {
    <!-- Table -->
    <div class="table-container">
      <table mat-table [dataSource]="users()" matSort>
        <ng-container matColumnDef="userName">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Tên đăng nhập</th>
          <td mat-cell *matCellDef="let user">{{ user.userName }}</td>
        </ng-container>

        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
          <td mat-cell *matCellDef="let user">{{ user.email }}</td>
        </ng-container>

        <ng-container matColumnDef="fullName">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Họ và tên</th>
          <td mat-cell *matCellDef="let user">{{ user.fullName ?? '-' }}</td>
        </ng-container>

        <ng-container matColumnDef="isActive">
          <th mat-header-cell *matHeaderCellDef>Trạng thái</th>
          <td mat-cell *matCellDef="let user">
            <mat-chip [color]="user.isActive ? 'primary' : 'warn'" highlighted>
              {{ user.isActive ? 'Hoạt động' : 'Đã khóa' }}
            </mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Thao tác</th>
          <td mat-cell *matCellDef="let user">
            <button mat-icon-button (click)="onNavigateToDetail(user.id)" matTooltip="Xem chi tiết">
              <mat-icon>visibility</mat-icon>
            </button>
            <button mat-icon-button [routerLink]="[user.id, 'edit']" matTooltip="Chỉnh sửa">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="onDelete(user)" matTooltip="Xóa">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" (click)="onNavigateToDetail(row.id)" class="clickable-row"></tr>
      </table>

      <mat-paginator
        [length]="totalCount()"
        [pageIndex]="pageIndex()"
        [pageSize]="pageSize()"
        [pageSizeOptions]="[10, 20, 50, 100]"
        (page)="onPageChange($event)"
      ></mat-paginator>
    </div>
  }
</div>
```

---

## 2. Form Component Pattern

### Form component (re-usable sub-form)

```typescript
@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFormComponent implements OnInit {
  private fb = inject(NonNullableFormBuilder);

  // Input / Output
  user = input<IUserDto | null>(null);  // null = create mode
  saved = output<IUserDto>();
  cancelled = output<void>();

  form!: FormGroup;
  isEditMode = computed(() => this.user() !== null);

  ngOnInit(): void {
    this.form = this.fb.group({
      userName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      fullName: [''],
      password: ['', this.isEditMode() ? [] : [Validators.required, Validators.minLength(8)]],
      isActive: [true],
    });

    const existing = this.user();
    if (existing) {
      this.form.patchValue(existing);
      this.form.get('password')?.clearValidators();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit(this.form.value);
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
```

### Form template

```html
<form [formGroup]="form" (ngSubmit)="onSubmit()" class="user-form">
  <mat-form-field appearance="outline">
    <mat-label>Tên đăng nhập</mat-label>
    <input matInput formControlName="userName" autocomplete="off" />
    @if (form.get('userName')?.hasError('required')) {
      <mat-error>Vui lòng nhập tên đăng nhập</mat-error>
    }
    @if (form.get('userName')?.hasError('minlength')) {
      <mat-error>Tên đăng nhập phải có ít nhất 3 ký tự</mat-error>
    }
  </mat-form-field>

  <mat-form-field appearance="outline">
    <mat-label>Email</mat-label>
    <input matInput type="email" formControlName="email" autocomplete="off" />
    @if (form.get('email')?.hasError('required')) {
      <mat-error>Vui lòng nhập email</mat-error>
    }
    @if (form.get('email')?.hasError('email')) {
      <mat-error>Email không hợp lệ</mat-error>
    }
  </mat-form-field>

  <!-- ... more fields ... -->

  <div class="form-actions">
    <button mat-button type="button" (click)="onCancel()">Hủy</button>
    <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
      {{ isEditMode() ? 'Cập nhật' : 'Tạo mới' }}
    </button>
  </div>
</form>
```

---

## 3. Create/Edit Page Pattern

```typescript
@Component({
  selector: 'app-user-create-edit-page',
  templateUrl: './user-create-edit.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserCreateEditPageComponent implements OnInit {
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  user = signal<IUserDto | null>(null);
  loading = signal(false);
  isEditMode = signal(false);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.loading.set(true);
      const res = await this.userService.getById(id);
      if (res.succeeded) {
        this.user.set(res.data);
      }
      this.loading.set(false);
    }
  }

  async onSaved(data: IUserDto): Promise<void> {
    this.loading.set(true);
    const res = this.isEditMode()
      ? await this.userService.update(this.user()!.id, data)
      : await this.userService.create(data as CreateUserRequest);
    this.loading.set(false);

    if (res.succeeded) {
      this.snackBar.open(
        this.isEditMode() ? 'Đã cập nhật người dùng' : 'Đã tạo người dùng mới',
        'Đóng', { duration: 3000 }
      );
      this.router.navigate(['/user-management']);
    } else {
      this.snackBar.open(res.message, 'Đóng', { duration: 5000 });
    }
  }

  onCancelled(): void {
    this.router.navigate(['/user-management']);
  }
}
```

---

## 4. Confirm Dialog Pattern

```typescript
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Hủy</button>
      <button mat-flat-button color="warn" (click)="onConfirm()">Xác nhận</button>
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  data = inject<{ title: string; message: string }>(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);

  onConfirm(): void { this.dialogRef.close(true); }
  onCancel(): void { this.dialogRef.close(false); }
}
```

---

## 5. Role Assignment Component Pattern

```typescript
@Component({
  selector: 'app-role-assignment',
  templateUrl: './role-assignment.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleAssignmentComponent {
  private roleService = inject(RoleService);

  assignedRoles = input<IRoleDto[]>([]);
  rolesChanged = output<IRoleDto[]>();

  allRoles = signal<IRoleDto[]>([]);
  availableRoles = computed(() =>
    this.allRoles().filter(r => !this.assignedRoles().find(a => a.id === r.id))
  );

  constructor() {
    this.loadRoles();
  }

  private async loadRoles(): Promise<void> {
    const res = await this.roleService.getList();
    if (res.succeeded) {
      this.allRoles.set(res.data.items);
    }
  }

  addRole(role: IRoleDto): void {
    this.rolesChanged.emit([...this.assignedRoles(), role]);
  }

  removeRole(roleId: string): void {
    this.rolesChanged.emit(this.assignedRoles().filter(r => r.id !== roleId));
  }
}
```

---

## 6. Filter Component Pattern

```typescript
@Component({
  selector: 'app-user-filter',
  templateUrl: './user-filter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFilterComponent {
  searchText = input<string>('');
  roleFilter = input<string | null>(null);
  statusFilter = input<'all' | 'active' | 'inactive'>('all');

  searchChange = output<string>();
  roleChange = output<string | null>();
  statusChange = output<'all' | 'active' | 'inactive'>();

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChange.emit(value);
  }
}
```

Filter template:

```html
<div class="filter-bar">
  <mat-form-field appearance="outline" class="search-field">
    <mat-label>Tìm kiếm</mat-label>
    <input matInput [value]="searchText()" (input)="onSearchInput($event)" placeholder="Tên, email..." />
    <mat-icon matSuffix>search</mat-icon>
  </mat-form-field>

  <mat-form-field appearance="outline">
    <mat-label>Trạng thái</mat-label>
    <mat-select [value]="statusFilter()" (selectionChange)="statusChange.emit($event.value)">
      <mat-option value="all">Tất cả</mat-option>
      <mat-option value="active">Hoạt động</mat-option>
      <mat-option value="inactive">Đã khóa</mat-option>
    </mat-select>
  </mat-form-field>

  <mat-form-field appearance="outline">
    <mat-label>Vai trò</mat-label>
    <mat-select [value]="roleFilter()" (selectionChange)="roleChange.emit($event.value)">
      <mat-option [value]="null">Tất cả</mat-option>
      @for (role of roles(); track role.id) {
        <mat-option [value]="role.name">{{ role.name }}</mat-option>
      }
    </mat-select>
  </mat-form-field>
</div>
```

---

## 7. Empty State Component

```typescript
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty-state">
      <mat-icon>{{ icon() }}</mat-icon>
      <h3>{{ title() }}</h3>
      @if (description()) {
        <p>{{ description() }}</p>
      }
      <ng-content></ng-content>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  icon = input<string>('inbox');
  title = input.required<string>();
  description = input<string | null>(null);
}
```

---

## 8. Trạng thái component: Loading / Error / Empty

Luôn xử lý đủ 4 trạng thái trong mọi page:

```html
@if (loading()) {
  <!-- Loading spinner -->
} @else if (error()) {
  <!-- Error message + retry button -->
} @else if (dataIsEmpty()) {
  <!-- Empty state -->
} @else {
  <!-- Normal content -->
}
```

import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltip } from '@angular/material/tooltip';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { UserService } from '../../../../core/services/user.service';
import { IUserDto } from '../../models/user.interface';
import { UserFilterComponent } from '../../components/user-filter/user-filter.component';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { firstValueFrom, map } from 'rxjs';

@Component({
  selector: 'app-user-list-page',
  imports: [
    RouterModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatIconButton,
    MatChipsModule,
    MatTooltip,
    MatProgressSpinner,
    DatePipe,
    UserFilterComponent,
    HasPermissionDirective,
  ],
  templateUrl: './user-list.page.html',
  styleUrls: ['./user-list.page.scss'],
})
export class UserListPageComponent implements OnInit {
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  users = signal<IUserDto[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  pageIndex = signal(0);
  pageSize = signal(20);
  totalCount = signal(0);

  searchText = signal('');
  statusFilter = signal<'all' | 'active' | 'inactive'>('all');

  displayedColumns = ['userName', 'email', 'fullName', 'isActive', 'createdAt', 'actions'];

  filterParams = computed(() => {
    const params: Record<string, unknown> = {
      page: this.pageIndex() + 1,
      pageSize: this.pageSize(),
    };
    if (this.searchText()) params['search'] = this.searchText();
    if (this.statusFilter() === 'active') params['isActive'] = true;
    if (this.statusFilter() === 'inactive') params['isActive'] = false;
    return params;
  });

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

  async onStatusFilter(status: 'all' | 'active' | 'inactive'): Promise<void> {
    this.statusFilter.set(status);
    this.pageIndex.set(0);
    await this.loadUsers();
  }

  onNavigateToDetail(userId: string): void {
    this.router.navigate(['/user-management', userId]);
  }

  onNavigateToCreate(): void {
    this.router.navigate(['/user-management', 'create']);
  }

  onNavigateToEdit(userId: string, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/user-management', userId, 'edit']);
  }

  async onDelete(user: IUserDto, event: Event): Promise<void> {
    event.stopPropagation();
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Xóa người dùng',
        message: `Bạn có chắc muốn xóa "${user.fullName ?? user.userName}"?`,
      },
    });
    const confirmed = await firstValueFrom(
      dialogRef.afterClosed().pipe(map((r) => r === true))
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

  async loadUsers(): Promise<void> {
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
}

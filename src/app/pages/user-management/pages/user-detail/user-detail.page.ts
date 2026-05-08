import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { UserService } from '../../../../core/services/user.service';
import { IUserDto } from '../../models/user.interface';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { firstValueFrom, map } from 'rxjs';

@Component({
  selector: 'app-user-detail-page',
  imports: [
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatCardModule,
    DatePipe,
    MatProgressSpinner,
    HasPermissionDirective,
  ],
  templateUrl: './user-detail.page.html',
  styleUrls: ['./user-detail.page.scss'],
})
export class UserDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  user = signal<IUserDto | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    await this.loadUser();
  }

  onEdit(): void {
    const id = this.user()?.id;
    if (id) this.router.navigate(['/user-management', id, 'edit']);
  }

  async onDelete(): Promise<void> {
    const user = this.user();
    if (!user) return;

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
      this.router.navigate(['/user-management']);
    } else {
      this.snackBar.open(res.message, 'Đóng', { duration: 5000 });
    }
  }

  onBack(): void {
    this.router.navigate(['/user-management']);
  }

  async loadUser(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Không tìm thấy ID người dùng');
      this.loading.set(false);
      return;
    }

    const res = await this.userService.getById(id);
    if (res.succeeded) {
      this.user.set(res.data);
    } else {
      this.error.set(res.message);
    }
    this.loading.set(false);
  }
}

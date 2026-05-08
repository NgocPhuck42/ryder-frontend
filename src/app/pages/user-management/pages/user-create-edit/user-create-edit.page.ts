import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { UserService, RoleService } from '../../../../core/services/user.service';
import { IUserDto, IRoleDto } from '../../models/user.interface';
import { UserFormComponent } from '../../components/user-form/user-form.component';

@Component({
  selector: 'app-user-create-edit-page',
  imports: [RouterModule, MatProgressSpinner, MatIconModule, UserFormComponent],
  templateUrl: './user-create-edit.page.html',
  styleUrls: ['./user-create-edit.page.scss'],
})
export class UserCreateEditPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private roleService = inject(RoleService);
  private snackBar = inject(MatSnackBar);

  user = signal<IUserDto | null>(null);
  allRoles = signal<IRoleDto[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  get isEdit(): boolean {
    return !!this.user();
  }

  async ngOnInit(): Promise<void> {
    await this.loadRoles();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      await this.loadUser(id);
    }
  }

  async onSaved(data: {
    userName: string;
    email: string;
    fullName: string | null;
    password?: string;
    isActive: boolean;
    roleIds: string[];
  }): Promise<void> {
    this.loading.set(true);
    const existing = this.user();
    let res;
    if (existing) {
      res = await this.userService.update(existing.id, data);
    } else {
      res = await this.userService.create({ ...data, password: data.password! });
    }
    this.loading.set(false);

    if (res.succeeded) {
      this.snackBar.open(
        existing ? 'Đã cập nhật người dùng' : 'Đã tạo người dùng',
        'Đóng',
        { duration: 3000 }
      );
      this.router.navigate(['/user-management']);
    } else {
      this.snackBar.open(res.message, 'Đóng', { duration: 5000 });
    }
  }

  onCancelled(): void {
    this.router.navigate(['/user-management']);
  }

  private async loadUser(id: string): Promise<void> {
    this.loading.set(true);
    const res = await this.userService.getById(id);
    if (res.succeeded) {
      this.user.set(res.data);
    } else {
      this.error.set(res.message);
    }
    this.loading.set(false);
  }

  private async loadRoles(): Promise<void> {
    const res = await this.roleService.getList();
    if (res.succeeded) {
      this.allRoles.set(res.data.items);
    }
  }
}

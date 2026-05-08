import { Component, output, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatNavList, MatListItem, MatListItemIcon, MatListItemTitle } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';

export interface INavItem {
  label: string;
  icon: string;
  route: string;
  permission?: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterModule, MatNavList, MatListItem, MatListItemIcon, MatListItemTitle, MatIcon],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  private authService = inject(AuthService);
  closed = output<void>();

  navItems: INavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Quản lý người dùng', icon: 'people', route: '/user-management', permission: 'identity:user:read' },
  ];

  isVisible(item: INavItem): boolean {
    if (!item.permission) return true;
    return this.authService.hasPermission(item.permission);
  }

  onNavigate(): void {
    this.closed.emit();
  }
}

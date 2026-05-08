import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [],
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPageComponent {
  authService = inject(AuthService);

  get userName(): string {
    return this.authService.currentUser()?.name ?? 'Người dùng';
  }
}

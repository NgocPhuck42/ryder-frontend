import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-auth-callback-page',
  imports: [MatProgressSpinner],
  template: `
    <div class="callback-page">
      <mat-spinner diameter="48" />
      <p>Đang xác thực...</p>
    </div>
  `,
  styles: `
    .callback-page {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100vh;
      gap: 16px;
    }
  `,
})
export class AuthCallbackPageComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  async ngOnInit(): Promise<void> {
    await this.authService.init();
    this.router.navigate(['/dashboard']);
  }
}

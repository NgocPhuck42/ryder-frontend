import { Component, inject, OnInit } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [MatButton, MatIcon],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPageComponent implements OnInit {
  authService = inject(AuthService);

  ngOnInit(): void {
    // Nếu đã authenticated, redirect về dashboard
    if (this.authService.isAuthenticated()) {
      return;
    }
  }

  onLogin(): void {
    this.authService.login();
  }
}

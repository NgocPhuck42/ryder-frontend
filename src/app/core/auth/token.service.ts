import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private accessToken: string | null = null;

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string | null): void {
    this.accessToken = token;
  }

  getRefreshToken(): string | null {
    return sessionStorage.getItem('refresh_token');
  }

  setRefreshToken(token: string | null): void {
    if (token) {
      sessionStorage.setItem('refresh_token', token);
    } else {
      sessionStorage.removeItem('refresh_token');
    }
  }

  clearAll(): void {
    this.accessToken = null;
    sessionStorage.removeItem('refresh_token');
  }
}

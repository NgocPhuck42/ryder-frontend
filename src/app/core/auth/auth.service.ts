import { Injectable, inject, signal } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { Router } from '@angular/router';
import { authCodeFlowConfig } from './auth.config';
import { TokenService } from './token.service';
import { from, map, Observable } from 'rxjs';

export interface ICurrentUser {
  sub: string;
  email: string;
  name: string;
  permissions: string[];
  tenantId: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private oauthService = inject(OAuthService);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  isAuthenticated = signal(false);
  currentUser = signal<ICurrentUser | null>(null);

  init(): Promise<void> {
    this.oauthService.configure(authCodeFlowConfig);
    return this.oauthService
      .loadDiscoveryDocument()
      .then(() => this.oauthService.tryLoginCodeFlow())
      .then(() => {
        if (this.oauthService.hasValidAccessToken()) {
          this.onLoginSuccess();
        }
      })
      .catch((err) => {
        console.error('OAuth init failed, continuing without auth:', err);
      });
  }

  login(): void {
    this.oauthService.initCodeFlow();
  }

  logout(): void {
    this.tokenService.clearAll();
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.oauthService.logOut();
    this.router.navigate(['/login']);
  }

  get isAuthenticated$(): Observable<boolean> {
    return from(this.oauthService.events).pipe(
      map(() => this.oauthService.hasValidAccessToken())
    );
  }

  getAccessToken(): string {
    return this.oauthService.getAccessToken();
  }

  getCurrentUser(): ICurrentUser | null {
    const claims = this.oauthService.getIdentityClaims();
    if (!claims) return null;
    return {
      sub: claims['sub'],
      email: claims['email'],
      name: claims['name'] ?? claims['email'],
      permissions: this.parsePermissions(claims),
      tenantId: claims['tenant_id'] ?? '00000000-0000-0000-0000-000000000001',
    };
  }

  hasPermission(permission: string): boolean {
    const user = this.currentUser();
    if (!user) return false;
    return user.permissions.includes(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some((p) => this.hasPermission(p));
  }

  private onLoginSuccess(): void {
    this.tokenService.setAccessToken(this.oauthService.getAccessToken());
    this.tokenService.setRefreshToken(this.oauthService.getRefreshToken());
    this.isAuthenticated.set(true);
    const user = this.getCurrentUser();
    if (user) this.currentUser.set(user);
  }

  private parsePermissions(claims: Record<string, unknown>): string[] {
    const perm = claims['permission'];
    if (Array.isArray(perm)) return perm as string[];
    if (typeof perm === 'string') return [perm];
    return [];
  }
}

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

export function permissionGuard(requiredPermissions: string[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
      authService.login();
      return false;
    }

    if (requiredPermissions.length === 0 || authService.hasAnyPermission(requiredPermissions)) {
      return true;
    }

    router.navigate(['/dashboard']);
    return false;
  };
}

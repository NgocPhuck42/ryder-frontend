import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { OAuthService } from 'angular-oauth2-oidc';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const oauthService = inject(OAuthService);

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        oauthService.logOut();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};

import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public — auth callback
  {
    path: 'auth/callback',
    loadComponent: () =>
      import('./pages/login/auth-callback.page').then((m) => m.AuthCallbackPageComponent),
  },

  // Public — login
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPageComponent),
  },

  // Protected routes — wrapped in AppLayout
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/app-layout/app-layout.component').then(
        (m) => m.AppLayoutComponent
      ),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.page').then(
            (m) => m.DashboardPageComponent
          ),
      },
      {
        path: 'user-management',
        loadChildren: () =>
          import('./pages/user-management/user-management.routes').then(
            (m) => m.userManagementRoutes
          ),
      },
    ],
  },

  // Fallback
  { path: '**', redirectTo: 'dashboard' },
];

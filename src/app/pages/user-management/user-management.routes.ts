import { Routes } from '@angular/router';

export const userManagementRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/user-list/user-list.page').then((m) => m.UserListPageComponent),
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./pages/user-create-edit/user-create-edit.page').then(
        (m) => m.UserCreateEditPageComponent
      ),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/user-detail/user-detail.page').then(
        (m) => m.UserDetailPageComponent
      ),
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/user-create-edit/user-create-edit.page').then(
        (m) => m.UserCreateEditPageComponent
      ),
  },
];

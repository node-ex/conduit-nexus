import { Route } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then((m) => m.RegisterComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
    canActivate: [authGuard],
  },
  {
    path: 'editor',
    loadComponent: () => import('./pages/editor/editor.component').then((m) => m.EditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'editor/:slug',
    loadComponent: () => import('./pages/editor/editor.component').then((m) => m.EditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'article/:slug',
    loadComponent: () => import('./pages/article/article.component').then((m) => m.ArticleComponent),
  },
  {
    path: 'profile/:username',
    loadComponent: () => import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'profile/:username/favorites',
    loadComponent: () => import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];

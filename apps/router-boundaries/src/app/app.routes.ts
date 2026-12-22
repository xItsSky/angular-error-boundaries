import { Routes } from '@angular/router';
import { archiveResolver } from './features/archive/archive.resolver';
import { NoticeErrorFallback } from './features/notice/notice-error-fallback';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadComponent: () =>
      import('./features/home/home').then(m => m.Home),
  },
  {
    path: 'notice',
    loadComponent: () =>
      import('./features/notice/notice').then(m => m.Notice),
    errorComponent: NoticeErrorFallback,
  },
  {
    path: 'preferences',
    loadComponent: () =>
      import('./features/preferences/preferences').then(m => m.Preferences),
  },
  {
    path: 'archive',
    loadComponent: () =>
      import('./features/archive/archive').then(m => m.Archive),
    resolve: { archive: archiveResolver },
  },
  { path: '**', redirectTo: 'home' },
];

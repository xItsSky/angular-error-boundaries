import { Routes } from '@angular/router';
import { archiveResolver } from './features/archive/archive.resolver';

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
      import('./features/notice/notice-page').then(m => m.NoticePage),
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

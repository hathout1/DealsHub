import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('../../components/feed/component').then((m) => m.FeedComponent),
  },
] satisfies Routes;

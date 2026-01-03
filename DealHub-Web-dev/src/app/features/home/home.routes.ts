import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('../../components/home/component').then((m) => m.HomeComponent),
  },
] satisfies Routes;

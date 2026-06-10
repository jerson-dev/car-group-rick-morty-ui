import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/episodes/episode-list/episode-list.component').then(
        m => m.EpisodeListComponent
      )
  },
  { path: '**', redirectTo: '' }
];

import { Component, inject, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { EpisodeService } from '../../../core/services/episode.service';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { EpisodeFiltersComponent } from '../episode-filters/episode-filters.component';
import { EpisodeDetailDialogComponent } from '../episode-detail-dialog/episode-detail-dialog.component';
import { Episode } from '../../../models/episode.model';

@Component({
  selector: 'app-episode-list',
  standalone: true,
  imports: [
    AsyncPipe,
    MatCardModule,
    MatDialogModule,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
    EpisodeFiltersComponent
  ],
  templateUrl: './episode-list.component.html',
  styleUrl: './episode-list.component.scss'
})
export class EpisodeListComponent implements OnInit {
  private readonly episodeService = inject(EpisodeService);
  private readonly dialog = inject(MatDialog);

  readonly displayState$ = this.episodeService.displayState$;
  readonly filteredEpisodes$ = this.episodeService.filteredEpisodes$;

  ngOnInit(): void {
    this.episodeService.loadAllEpisodes();
  }

  openDetail(episode: Episode): void {
    this.dialog.open(EpisodeDetailDialogComponent, {
      width: '520px',
      maxWidth: '95vw',
      data: episode
    });
  }
}

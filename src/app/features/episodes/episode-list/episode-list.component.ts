import { Component, inject, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { combineLatest, map } from 'rxjs';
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
    MatPaginatorModule,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
    EpisodeFiltersComponent
  ],
  templateUrl: './episode-list.component.html',
  styleUrl: './episode-list.component.scss',
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateY(12px)' }),
            stagger(40, [animate('250ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))])
          ],
          { optional: true }
        )
      ])
    ])
  ]
})
export class EpisodeListComponent implements OnInit {
  private readonly episodeService = inject(EpisodeService);
  private readonly dialog = inject(MatDialog);

  readonly displayState$ = this.episodeService.displayState$;
  readonly paginatedEpisodes$ = this.episodeService.paginatedEpisodes$;
  readonly pageSize = this.episodeService.pageSize;

  readonly paginatorState$ = combineLatest([
    this.episodeService.filteredEpisodes$,
    this.episodeService.currentPage$
  ]).pipe(
    map(([episodes, page]) => ({
      length: episodes.length,
      pageIndex: page
    }))
  );

  ngOnInit(): void {
    this.episodeService.loadAllEpisodes();
  }

  onPageChange(event: PageEvent): void {
    this.episodeService.setPage(event.pageIndex);
  }

  openDetail(episode: Episode): void {
    this.dialog.open(EpisodeDetailDialogComponent, {
      width: '520px',
      maxWidth: '95vw',
      data: episode
    });
  }
}

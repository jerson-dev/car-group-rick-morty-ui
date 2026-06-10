import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { combineLatest, map, startWith } from 'rxjs';
import { EpisodeService } from '../../../core/services/episode.service';
import { EpisodeSortBy } from '../../../models/episode.model';

@Component({
  selector: 'app-episode-filters',
  standalone: true,
  imports: [
    FormsModule,
    AsyncPipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <div class="filters">
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Buscar por nombre</mat-label>
        <input
          matInput
          [ngModel]="searchTerm"
          (ngModelChange)="onSearchChange($event)"
          placeholder="Ej: Rick"
        />
      </mat-form-field>

      <mat-form-field appearance="outline" class="season-field">
        <mat-label>Temporada</mat-label>
        <mat-select
          [ngModel]="selectedSeason"
          (ngModelChange)="onSeasonChange($event)"
        >
          <mat-option [value]="null">Todas</mat-option>
          @for (season of seasons$ | async; track season) {
            <mat-option [value]="season">Temporada {{ season }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="sort-field">
        <mat-label>Ordenar por</mat-label>
        <mat-select
          [ngModel]="selectedSort"
          (ngModelChange)="onSortChange($event)"
        >
          <mat-option value="name-asc">Nombre A → Z</mat-option>
          <mat-option value="name-desc">Nombre Z → A</mat-option>
          <mat-option value="season-asc">Temporada ascendente</mat-option>
          <mat-option value="season-desc">Temporada descendente</mat-option>
        </mat-select>
      </mat-form-field>

      <button mat-stroked-button type="button" class="clear-button" (click)="clearFilters()">
        Limpiar filtros
      </button>
    </div>
  `,
  styles: [`
    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .search-field {
      flex: 1;
      min-width: 200px;
    }

    .season-field,
    .sort-field {
      min-width: 180px;
    }

    .clear-button {
      margin-bottom: 1.25em;
    }
  `]
})
export class EpisodeFiltersComponent implements OnInit {
  private readonly episodeService = inject(EpisodeService);

  searchTerm = '';
  selectedSeason: number | null = null;
  selectedSort: EpisodeSortBy = 'name-asc';

  readonly seasons$ = combineLatest([
    this.episodeService.episodes$,
    this.episodeService.viewState$.pipe(startWith({ status: 'loading' as const }))
  ]).pipe(
    map(([episodes]) => [...new Set(episodes.map(e => e.season))].sort((a, b) => a - b))
  );

  ngOnInit(): void {
    this.episodeService.filters$.subscribe(filters => {
      this.searchTerm = filters.searchTerm;
      this.selectedSeason = filters.season;
      this.selectedSort = filters.sortBy;
    });
  }

  onSearchChange(value: string): void {
    this.episodeService.setFilters({ searchTerm: value });
  }

  onSeasonChange(value: number | null): void {
    this.episodeService.setFilters({ season: value });
  }

  onSortChange(value: EpisodeSortBy): void {
    this.episodeService.setFilters({ sortBy: value });
  }

  clearFilters(): void {
    this.episodeService.clearFilters();
  }
}

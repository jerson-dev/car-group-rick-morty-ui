import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  catchError,
  combineLatest,
  EMPTY,
  expand,
  map,
  reduce,
  shareReplay,
  tap
} from 'rxjs';
import { EpisodeApiResponse, PaginatedResponse } from '../../models/api-response.model';
import { Episode, EpisodeFilters, EpisodeSortBy, ViewState } from '../../models/episode.model';

const API_BASE = 'https://rickandmortyapi.com/api';
const DEFAULT_FILTERS: EpisodeFilters = {
  searchTerm: '',
  season: null,
  sortBy: 'name-asc'
};

@Injectable({ providedIn: 'root' })
export class EpisodeService {
  private readonly episodesSubject = new BehaviorSubject<Episode[]>([]);
  private readonly filtersSubject = new BehaviorSubject<EpisodeFilters>(DEFAULT_FILTERS);
  private readonly viewStateSubject = new BehaviorSubject<ViewState>({ status: 'loading' });
  private readonly currentPageSubject = new BehaviorSubject<number>(0);

  readonly pageSize = 20;
  readonly episodes$ = this.episodesSubject.asObservable();
  readonly filters$ = this.filtersSubject.asObservable();
  readonly viewState$ = this.viewStateSubject.asObservable();
  readonly currentPage$ = this.currentPageSubject.asObservable();

  readonly filteredEpisodes$ = combineLatest([this.episodes$, this.filters$]).pipe(
    map(([episodes, filters]) => this.filterEpisodes(episodes, filters))
  );

  readonly paginatedEpisodes$ = combineLatest([
    this.filteredEpisodes$,
    this.currentPage$
  ]).pipe(
    map(([episodes, page]) => {
      const start = page * this.pageSize;
      return episodes.slice(start, start + this.pageSize);
    })
  );

  readonly displayState$ = combineLatest([this.viewState$, this.filteredEpisodes$]).pipe(
    map(([viewState, filtered]) => {
      if (viewState.status === 'loading' || viewState.status === 'error') {
        return viewState;
      }

      if (filtered.length === 0) {
        return { status: 'empty' as const };
      }

      return { status: 'success' as const };
    })
  );

  constructor(private readonly http: HttpClient) {}

  loadAllEpisodes(): void {
    this.viewStateSubject.next({ status: 'loading' });

    this.fetchAllPages(`${API_BASE}/episode`)
      .pipe(
        tap(episodes => {
          this.episodesSubject.next(episodes);
          this.currentPageSubject.next(0);
          this.viewStateSubject.next({ status: 'success' });
        }),
        catchError(error => {
          const message =
            error?.message ?? 'No se pudo conectar con la API de Rick and Morty.';
          this.viewStateSubject.next({ status: 'error', errorMessage: message });
          return EMPTY;
        })
      )
      .subscribe();
  }

  setFilters(filters: Partial<EpisodeFilters>): void {
    this.filtersSubject.next({ ...this.filtersSubject.value, ...filters });
    this.currentPageSubject.next(0);
  }

  clearFilters(): void {
    this.filtersSubject.next(DEFAULT_FILTERS);
    this.currentPageSubject.next(0);
  }

  setPage(page: number): void {
    this.currentPageSubject.next(page);
  }

  getAvailableSeasons(): number[] {
    const seasons = this.episodesSubject.value.map(ep => ep.season);
    return [...new Set(seasons)].sort((a, b) => a - b);
  }

  extractSeason(episodeCode: string): number {
    const match = episodeCode.match(/S(\d+)E/);
    return match ? parseInt(match[1], 10) : 0;
  }

  filterEpisodes(episodes: Episode[], filters: EpisodeFilters): Episode[] {
    const filtered = episodes.filter(episode => {
      const matchesName =
        !filters.searchTerm ||
        episode.name.toLowerCase().includes(filters.searchTerm.toLowerCase().trim());

      const matchesSeason =
        filters.season === null || episode.season === filters.season;

      return matchesName && matchesSeason;
    });

    return this.sortEpisodes(filtered, filters.sortBy);
  }

  private sortEpisodes(episodes: Episode[], sortBy: EpisodeSortBy): Episode[] {
    const sorted = [...episodes];

    switch (sortBy) {
      case 'name-desc':
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case 'season-asc':
        return sorted.sort((a, b) => a.season - b.season || a.name.localeCompare(b.name));
      case 'season-desc':
        return sorted.sort((a, b) => b.season - a.season || a.name.localeCompare(b.name));
      case 'name-asc':
      default:
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  private fetchAllPages(initialUrl: string): Observable<Episode[]> {
    return this.http.get<PaginatedResponse<EpisodeApiResponse>>(initialUrl).pipe(
      expand(response =>
        response.info.next
          ? this.http.get<PaginatedResponse<EpisodeApiResponse>>(response.info.next)
          : EMPTY
      ),
      map(response => response.results.map(item => this.mapEpisode(item))),
      reduce((acc, page) => acc.concat(page), [] as Episode[]),
      shareReplay(1)
    );
  }

  private mapEpisode(item: EpisodeApiResponse): Episode {
    return {
      id: item.id,
      name: item.name,
      air_date: item.air_date,
      episode: item.episode,
      characters: item.characters,
      url: item.url,
      season: this.extractSeason(item.episode)
    };
  }
}

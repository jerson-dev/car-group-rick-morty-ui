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
  of,
  reduce,
  tap
} from 'rxjs';
import { EpisodeApiResponse, PaginatedResponse } from '../../models/api-response.model';
import { Episode, EpisodeFilters, ViewState } from '../../models/episode.model';

const API_BASE = 'https://rickandmortyapi.com/api';

@Injectable({ providedIn: 'root' })
export class EpisodeService {
  private readonly episodesSubject = new BehaviorSubject<Episode[]>([]);
  private readonly filtersSubject = new BehaviorSubject<EpisodeFilters>({
    searchTerm: '',
    season: null
  });
  private readonly viewStateSubject = new BehaviorSubject<ViewState>({ status: 'loading' });

  readonly episodes$ = this.episodesSubject.asObservable();
  readonly filters$ = this.filtersSubject.asObservable();
  readonly viewState$ = this.viewStateSubject.asObservable();

  readonly filteredEpisodes$ = combineLatest([this.episodes$, this.filters$]).pipe(
    map(([episodes, filters]) => this.filterEpisodes(episodes, filters))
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
          this.viewStateSubject.next({ status: 'success' });
        }),
        catchError(() => {
          this.viewStateSubject.next({
            status: 'error',
            errorMessage: 'No se pudo conectar con la API de Rick and Morty.'
          });
          return EMPTY;
        })
      )
      .subscribe();
  }

  setFilters(filters: Partial<EpisodeFilters>): void {
    this.filtersSubject.next({ ...this.filtersSubject.value, ...filters });
  }

  clearFilters(): void {
    this.filtersSubject.next({ searchTerm: '', season: null });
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
    return episodes.filter(episode => {
      const matchesName =
        !filters.searchTerm ||
        episode.name.toLowerCase().includes(filters.searchTerm.toLowerCase().trim());

      const matchesSeason =
        filters.season === null || episode.season === filters.season;

      return matchesName && matchesSeason;
    });
  }

  private fetchAllPages(initialUrl: string): Observable<Episode[]> {
    return this.http.get<PaginatedResponse<EpisodeApiResponse>>(initialUrl).pipe(
      expand(response =>
        response.info.next
          ? this.http.get<PaginatedResponse<EpisodeApiResponse>>(response.info.next)
          : EMPTY
      ),
      map(response => response.results.map(item => this.mapEpisode(item))),
      reduce((acc, page) => acc.concat(page), [] as Episode[])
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

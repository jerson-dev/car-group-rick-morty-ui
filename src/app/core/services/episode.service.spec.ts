import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EpisodeService } from './episode.service';
import { Episode } from '../../models/episode.model';
import { PaginatedResponse, EpisodeApiResponse } from '../../models/api-response.model';

describe('EpisodeService', () => {
  let service: EpisodeService;
  let httpMock: HttpTestingController;

  const mockPage1: PaginatedResponse<EpisodeApiResponse> = {
    info: { count: 2, pages: 2, next: 'https://rickandmortyapi.com/api/episode?page=2', prev: null },
    results: [
      {
        id: 1,
        name: 'Pilot',
        air_date: 'December 2, 2013',
        episode: 'S01E01',
        characters: [],
        url: 'https://rickandmortyapi.com/api/episode/1',
        created: '2017-11-10T12:56:33.798Z'
      }
    ]
  };

  const mockPage2: PaginatedResponse<EpisodeApiResponse> = {
    info: { count: 2, pages: 2, next: null, prev: 'https://rickandmortyapi.com/api/episode?page=1' },
    results: [
      {
        id: 2,
        name: 'Rick Potion #9',
        air_date: 'December 9, 2013',
        episode: 'S01E06',
        characters: [],
        url: 'https://rickandmortyapi.com/api/episode/2',
        created: '2017-11-10T12:56:33.798Z'
      }
    ]
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EpisodeService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(EpisodeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loadAllEpisodes carga todas las páginas', () => {
    service.loadAllEpisodes();

    const req1 = httpMock.expectOne('https://rickandmortyapi.com/api/episode');
    expect(req1.request.method).toBe('GET');
    req1.flush(mockPage1);

    const req2 = httpMock.expectOne('https://rickandmortyapi.com/api/episode?page=2');
    req2.flush(mockPage2);

    let episodes: Episode[] = [];
    service.episodes$.subscribe(e => (episodes = e));
    expect(episodes.length).toBe(2);
    expect(episodes[0].season).toBe(1);
  });

  it('loadAllEpisodes maneja error', () => {
    service.loadAllEpisodes();

    const req = httpMock.expectOne('https://rickandmortyapi.com/api/episode');
    req.error(new ProgressEvent('error'));

    let viewState: { status: string; errorMessage?: string } = { status: 'loading' };
    service.viewState$.subscribe(s => (viewState = s));
    expect(viewState.status).toBe('error');
    expect(viewState.errorMessage).toBeTruthy();
  });

  it('filterEpisodes filtra por nombre case-insensitive', () => {
    const episodes: Episode[] = [
      { id: 1, name: 'Pilot', air_date: '', episode: 'S01E01', characters: [], url: '', season: 1 },
      { id: 2, name: 'Rick Potion', air_date: '', episode: 'S01E06', characters: [], url: '', season: 1 }
    ];

    const result = service.filterEpisodes(episodes, { searchTerm: 'rick', season: null, sortBy: 'name-asc' });
    expect(result.length).toBe(1);
    expect(result[0].name).toBe('Rick Potion');
  });

  it('filterEpisodes filtra por temporada', () => {
    const episodes: Episode[] = [
      { id: 1, name: 'Pilot', air_date: '', episode: 'S01E01', characters: [], url: '', season: 1 },
      { id: 2, name: 'Other', air_date: '', episode: 'S02E01', characters: [], url: '', season: 2 }
    ];

    const result = service.filterEpisodes(episodes, { searchTerm: '', season: 2, sortBy: 'name-asc' });
    expect(result.length).toBe(1);
    expect(result[0].season).toBe(2);
  });

  it('filterEpisodes combina nombre y temporada con AND', () => {
    const episodes: Episode[] = [
      { id: 1, name: 'Rick Pilot', air_date: '', episode: 'S01E01', characters: [], url: '', season: 1 },
      { id: 2, name: 'Rick Summer', air_date: '', episode: 'S02E01', characters: [], url: '', season: 2 }
    ];

    const result = service.filterEpisodes(episodes, { searchTerm: 'rick', season: 1, sortBy: 'name-asc' });
    expect(result.length).toBe(1);
    expect(result[0].id).toBe(1);
  });

  it('filterEpisodes retorna vacío sin coincidencias', () => {
    const episodes: Episode[] = [
      { id: 1, name: 'Pilot', air_date: '', episode: 'S01E01', characters: [], url: '', season: 1 }
    ];

    const result = service.filterEpisodes(episodes, { searchTerm: 'xyz', season: null, sortBy: 'name-asc' });
    expect(result.length).toBe(0);
  });

  it('extractSeason parsea código de episodio', () => {
    expect(service.extractSeason('S03E05')).toBe(3);
    expect(service.extractSeason('invalid')).toBe(0);
  });

  it('filterEpisodes ordena por nombre descendente', () => {
    const episodes: Episode[] = [
      { id: 1, name: 'Alpha', air_date: '', episode: 'S01E01', characters: [], url: '', season: 1 },
      { id: 2, name: 'Zeta', air_date: '', episode: 'S01E02', characters: [], url: '', season: 1 }
    ];

    const result = service.filterEpisodes(episodes, { searchTerm: '', season: null, sortBy: 'name-desc' });
    expect(result[0].name).toBe('Zeta');
    expect(result[1].name).toBe('Alpha');
  });
});

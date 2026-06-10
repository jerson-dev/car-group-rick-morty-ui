export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  season: number;
}

export type EpisodeSortBy = 'name-asc' | 'name-desc' | 'season-asc' | 'season-desc';

export interface EpisodeFilters {
  searchTerm: string;
  season: number | null;
  sortBy: EpisodeSortBy;
}

export type ViewStatus = 'loading' | 'success' | 'error' | 'empty';

export interface ViewState {
  status: ViewStatus;
  errorMessage?: string;
}

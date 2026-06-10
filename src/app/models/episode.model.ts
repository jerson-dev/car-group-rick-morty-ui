export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  season: number;
}

export interface EpisodeFilters {
  searchTerm: string;
  season: number | null;
}

export type ViewStatus = 'loading' | 'success' | 'error' | 'empty';

export interface ViewState {
  status: ViewStatus;
  errorMessage?: string;
}

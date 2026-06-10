import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import { Character } from '../../models/character.model';

@Injectable({ providedIn: 'root' })
export class CharacterService {
  constructor(private readonly http: HttpClient) {}

  getCharactersByUrls(urls: string[]): Observable<Character[]> {
    if (urls.length === 0) {
      return of([]);
    }

    const requests = urls.map(url =>
      this.http.get<Character>(url).pipe(catchError(() => of(null)))
    );

    return forkJoin(requests).pipe(
      map(characters => characters.filter((c): c is Character => c !== null))
    );
  }
}

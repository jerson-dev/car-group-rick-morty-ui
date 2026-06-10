import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CharacterService } from './character.service';

describe('CharacterService', () => {
  let service: CharacterService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CharacterService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(CharacterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('getCharactersByUrls retorna personajes', () => {
    const urls = [
      'https://rickandmortyapi.com/api/character/1',
      'https://rickandmortyapi.com/api/character/2'
    ];

    service.getCharactersByUrls(urls).subscribe(characters => {
      expect(characters.length).toBe(2);
      expect(characters[0].name).toBe('Rick Sanchez');
    });

    const req1 = httpMock.expectOne(urls[0]);
    req1.flush({ id: 1, name: 'Rick Sanchez', status: 'Alive', species: 'Human', image: '', url: urls[0] });

    const req2 = httpMock.expectOne(urls[1]);
    req2.flush({ id: 2, name: 'Morty Smith', status: 'Alive', species: 'Human', image: '', url: urls[1] });
  });

  it('getCharactersByUrls omite fallos individuales', () => {
    const urls = ['https://rickandmortyapi.com/api/character/1'];

    service.getCharactersByUrls(urls).subscribe(characters => {
      expect(characters.length).toBe(0);
    });

    const req = httpMock.expectOne(urls[0]);
    req.error(new ProgressEvent('error'));
  });

  it('getCharactersByUrls retorna vacío sin urls', () => {
    service.getCharactersByUrls([]).subscribe(characters => {
      expect(characters.length).toBe(0);
    });
  });
});

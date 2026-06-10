import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CharacterService } from '../../../core/services/character.service';
import { Episode } from '../../../models/episode.model';
import { Character } from '../../../models/character.model';

@Component({
  selector: 'app-episode-detail-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatListModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.name }}</h2>
    <mat-dialog-content>
      <p><strong>Código:</strong> {{ data.episode }}</p>
      <p><strong>Fecha de emisión:</strong> {{ data.air_date }}</p>
      <p><strong>Temporada:</strong> {{ data.season }}</p>

      <h3>Personajes</h3>
      @if (loadingCharacters) {
        <mat-spinner diameter="32"></mat-spinner>
      } @else if (characters.length > 0) {
        <mat-list>
          @for (character of characters; track character.id) {
            <mat-list-item>{{ character.name }}</mat-list-item>
          }
        </mat-list>
      } @else {
        <p class="no-characters">No se pudieron cargar los personajes.</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="close()">Cerrar</button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content p {
      margin: 0.25rem 0;
    }

    h3 {
      margin-top: 1rem;
      margin-bottom: 0.5rem;
    }

    .no-characters {
      color: #888;
      font-style: italic;
    }
  `]
})
export class EpisodeDetailDialogComponent implements OnInit {
  readonly data = inject<Episode>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<EpisodeDetailDialogComponent>);
  private readonly characterService = inject(CharacterService);

  characters: Character[] = [];
  loadingCharacters = true;

  ngOnInit(): void {
    const urls = this.data.characters.slice(0, 10);
    this.characterService.getCharactersByUrls(urls).subscribe({
      next: characters => {
        this.characters = characters;
        this.loadingCharacters = false;
      },
      error: () => {
        this.characters = [];
        this.loadingCharacters = false;
      }
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}

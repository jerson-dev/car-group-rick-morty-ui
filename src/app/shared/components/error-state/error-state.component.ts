import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="state-container">
      <mat-icon color="warn">error_outline</mat-icon>
      <h2>Error al cargar episodios</h2>
      <p>{{ message }}</p>
    </div>
  `,
  styles: [`
    .state-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 3rem;
      text-align: center;
      color: #c62828;
    }

    mat-icon {
      font-size: 3rem;
      width: 3rem;
      height: 3rem;
    }

    h2 {
      margin: 0;
      font-size: 1.25rem;
    }

    p {
      margin: 0;
      color: #555;
    }
  `]
})
export class ErrorStateComponent {
  @Input({ required: true }) message!: string;
}

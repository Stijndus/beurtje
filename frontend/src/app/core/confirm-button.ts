import { Component, input, output, signal } from '@angular/core';

/** Delete button that asks once more in place. */
@Component({
  selector: 'app-confirm-button',
  template: `
    @if (asking()) {
      <div class="row">
        <span>{{ question() }}</span>
        <span class="row">
          <button type="button" class="danger" (click)="asking.set(false); confirmed.emit()">
            Ja, verwijderen
          </button>
          <button type="button" class="quiet" (click)="asking.set(false)">Annuleren</button>
        </span>
      </div>
    } @else {
      <button type="button" class="danger" (click)="asking.set(true)">{{ label() }}</button>
    }
  `,
})
export class ConfirmButton {
  readonly label = input.required<string>();
  readonly question = input.required<string>();
  readonly confirmed = output<void>();
  protected readonly asking = signal(false);
}

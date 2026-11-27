import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="d-inline-flex align-items-center gap-1">
      <div class="d-inline-flex align-items-center" [attr.aria-label]="'Rated ' + rating() + ' out of 5'">
        @for (star of stars; track star) {
          @if (rating() >= star) {
            <i class="fa-solid fa-star text-warning" [style.font-size]="size()"></i>
          } @else if (rating() >= star - 0.5) {
            <i class="fa-solid fa-star-half-stroke text-warning" [style.font-size]="size()"></i>
          } @else {
            <i class="fa-regular fa-star text-secondary opacity-25" [style.font-size]="size()"></i>
          }
        }
      </div>
      @if (showValue()) {
        <span class="text-muted fw-medium" [style.font-size]="textSize()">
          {{ rating() | number: '1.0-1' }}
          @if (count() !== null && count() !== undefined) {
            <span>({{ count() }})</span>
          }
        </span>
      }
    </div>
  `,
})
export class StarRatingComponent {
  readonly rating = input<number>(0);
  readonly count = input<number | null | undefined>(null);
  readonly showValue = input<boolean>(true);
  readonly size = input<string>('0.75rem');
  readonly textSize = input<string>('0.75rem');
  readonly stars = [1, 2, 3, 4, 5];
}

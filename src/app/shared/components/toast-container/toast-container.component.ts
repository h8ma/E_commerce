import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="toast-container position-fixed bottom-0 end-0 p-3"
      style="z-index: 1090; max-width: 360px;"
      aria-live="polite"
      aria-atomic="true"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast show border-0 shadow-lg rounded-3 mb-2 overflow-hidden"
          role="alert"
        >
          <div class="d-flex align-items-start gap-2 p-3 bg-white border-start border-4"
            [class.border-success]="toast.type === 'success'"
            [class.border-danger]="toast.type === 'error'"
            [class.border-warning]="toast.type === 'warning'"
            [class.border-info]="toast.type === 'info'"
          >
            <div class="pt-1">
              @switch (toast.type) {
                @case ('success') {
                  <i class="fa-solid fa-circle-check text-success"></i>
                }
                @case ('error') {
                  <i class="fa-solid fa-circle-xmark text-danger"></i>
                }
                @case ('warning') {
                  <i class="fa-solid fa-triangle-exclamation text-warning"></i>
                }
                @default {
                  <i class="fa-solid fa-circle-info text-info"></i>
                }
              }
            </div>
            <div class="flex-grow-1 small">
              <div class="fw-bold text-dark">{{ toast.title }}</div>
              @if (toast.description) {
                <div class="text-muted">{{ toast.description }}</div>
              }
            </div>
            <button
              type="button"
              class="btn-close btn-close-sm ms-2"
              aria-label="Close"
              (click)="toastService.dismiss(toast.id)"
            ></button>
          </div>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}

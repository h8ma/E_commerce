import { Component, inject } from '@angular/core';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-loading-overlay',
  standalone: true,
  template: `
    @if (loading.isLoading()) {
      <div
        class="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
        style="z-index: 1085; background: rgba(255, 255, 255, 0.55); backdrop-filter: blur(2px);"
      >
        <div class="bg-white rounded-4 shadow-lg px-4 py-3 d-flex align-items-center gap-3 border">
          <div class="spinner-border text-fc" role="status" style="width: 1.5rem; height: 1.5rem;">
            <span class="visually-hidden">Loading...</span>
          </div>
          <span class="fw-semibold text-dark small">Loading FreshCart...</span>
        </div>
      </div>
    }
  `,
})
export class LoadingOverlayComponent {
  readonly loading = inject(LoadingService);
}

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './shared/components/footer/footer.component';
import { LoadingOverlayComponent } from './shared/components/loading-overlay/loading-overlay.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { QuickViewModalComponent } from './shared/components/quick-view-modal/quick-view-modal.component';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    ToastContainerComponent,
    LoadingOverlayComponent,
    QuickViewModalComponent,
  ],
  template: `
    <div class="d-flex flex-column min-vh-100">
      <app-navbar />
      <main class="flex-grow-1 fc-fade-in">
        <router-outlet />
      </main>
      <app-footer />
    </div>
    <app-quick-view-modal />
    <app-toast-container />
    <app-loading-overlay />
  `,
})
export class App {}

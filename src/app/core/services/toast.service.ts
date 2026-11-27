import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  title: string;
  description?: string;
  type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<ToastItem[]>([]);

  show(title: string, description = '', type: ToastType = 'info', durationMs = 3500): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, title, description, type }]);

    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }

  success(title: string, description = ''): void {
    this.show(title, description, 'success');
  }

  error(title: string, description = ''): void {
    this.show(title, description, 'error', 4500);
  }

  info(title: string, description = ''): void {
    this.show(title, description, 'info');
  }

  warning(title: string, description = ''): void {
    this.show(title, description, 'warning');
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((item) => item.id !== id));
  }
}

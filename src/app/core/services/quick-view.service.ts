import { Injectable, signal } from '@angular/core';
import { Product } from '../models/ecommerce.models';

@Injectable({ providedIn: 'root' })
export class QuickViewService {
  readonly selectedProduct = signal<Product | null>(null);

  open(product: Product): void {
    this.selectedProduct.set(product);
  }

  close(): void {
    this.selectedProduct.set(null);
  }
}

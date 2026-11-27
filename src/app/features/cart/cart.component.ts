import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { EgpCurrencyPipe } from '../../shared/pipes/egp-currency.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, EgpCurrencyPipe],
  templateUrl: './cart.component.html',
})
export class CartComponent implements OnInit {
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly updatingId = signal<string | null>(null);
  promoCode = '';
  readonly appliedDiscountRate = signal<number>(0);

  ngOnInit(): void {
    this.cart.loadCart().subscribe();
  }

  updateQty(productId: string, count: number): void {
    if (count < 1) return;
    this.updatingId.set(productId);
    this.cart.updateQuantity(productId, count).subscribe({
      next: () => this.updatingId.set(null),
      error: (err: Error) => {
        this.updatingId.set(null);
        this.toast.error('Error', err.message || 'Failed to update quantity.');
      },
    });
  }

  removeItem(productId: string): void {
    this.updatingId.set(productId);
    this.cart.removeItem(productId).subscribe({
      next: () => this.updatingId.set(null),
      error: (err: Error) => {
        this.updatingId.set(null);
        this.toast.error('Error', err.message || 'Failed to remove item.');
      },
    });
  }

  clearAll(): void {
    this.cart.clearCart().subscribe({
      error: (err: Error) => this.toast.error('Error', err.message || 'Failed to clear cart.'),
    });
  }

  applyPromo(): void {
    const code = this.promoCode.trim().toUpperCase();
    if (code === 'ORGANIC40') {
      this.appliedDiscountRate.set(0.4);
      this.toast.success('Promo Applied', 'ORGANIC40 (40% estimated preview discount).');
    } else if (code === 'FRESH25') {
      this.appliedDiscountRate.set(0.25);
      this.toast.success('Promo Applied', 'FRESH25 (25% estimated preview discount).');
    } else {
      this.appliedDiscountRate.set(0);
      this.toast.warning('Invalid Code', 'Try ORGANIC40 or FRESH25.');
    }
  }

  discountedTotal(): number {
    const subtotal = this.cart.totalPrice();
    return Math.round(subtotal * (1 - this.appliedDiscountRate()));
  }
}

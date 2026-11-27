import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/ecommerce.models';
import { CartService } from '../../../core/services/cart.service';
import { QuickViewService } from '../../../core/services/quick-view.service';
import { ToastService } from '../../../core/services/toast.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { EgpCurrencyPipe } from '../../pipes/egp-currency.pipe';
import { StarRatingComponent } from '../star-rating/star-rating.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink, EgpCurrencyPipe, StarRatingComponent],
  template: `
    <article class="fc-card h-100 d-flex flex-column position-relative overflow-hidden p-3">
      <!-- Discount badge (top-left) -->
      @if (discountPercent() > 0) {
        <span
          class="badge bg-danger position-absolute top-0 start-0 m-2 px-2 py-1 rounded-2 fw-bold"
          style="z-index: 2; font-size: 0.7rem;"
        >
          -{{ discountPercent() }}%
        </span>
      }

      <!-- Floating action icons (top-right, matching screenshot) -->
      <div
        class="position-absolute top-0 end-0 m-2 d-flex flex-column gap-1"
        style="z-index: 2;"
      >
        <button
          type="button"
          class="btn btn-sm bg-white border rounded-circle shadow-sm d-flex align-items-center justify-content-center"
          style="width: 30px; height: 30px;"
          [attr.aria-label]="isFavorite() ? 'Remove from wishlist' : 'Add to wishlist'"
          [title]="isFavorite() ? 'Remove from wishlist' : 'Add to wishlist'"
          (click)="onToggleWishlist($event)"
        >
          <i
            [class]="isFavorite() ? 'fa-solid fa-heart text-danger' : 'fa-regular fa-heart text-secondary'"
            style="font-size: 0.75rem;"
          ></i>
        </button>

        <button
          type="button"
          class="btn btn-sm bg-white border rounded-circle shadow-sm d-flex align-items-center justify-content-center"
          style="width: 30px; height: 30px;"
          aria-label="Compare product"
          title="Compare"
          (click)="onCompare($event)"
        >
          <i class="fa-solid fa-arrows-rotate text-secondary" style="font-size: 0.72rem;"></i>
        </button>

        <button
          type="button"
          class="btn btn-sm bg-white border rounded-circle shadow-sm d-flex align-items-center justify-content-center"
          style="width: 30px; height: 30px;"
          aria-label="Quick view"
          title="Quick view"
          (click)="onQuickView($event)"
        >
          <i class="fa-regular fa-eye text-secondary" style="font-size: 0.72rem;"></i>
        </button>
      </div>

      <!-- Product image -->
      <a
        [routerLink]="['/products', product()._id]"
        class="d-block text-decoration-none text-center mb-3 overflow-hidden rounded-3 bg-light"
        style="height: 195px;"
      >
        <img
          [src]="product().imageCover"
          [alt]="product().title"
          loading="lazy"
          class="w-100 h-100 p-2 product-img"
          style="object-fit: contain; transition: transform 0.35s ease;"
        />
      </a>

      <!-- Category & Title -->
      <div class="flex-grow-1 d-flex flex-column">
        <span class="text-muted mb-1" style="font-size: 0.72rem;">
          {{ product().category.name }}
        </span>

        <a
          [routerLink]="['/products', product()._id]"
          class="text-decoration-none text-dark fw-semibold line-clamp-2 mb-2"
          style="font-size: 0.875rem; min-height: 2.5rem; line-height: 1.35;"
        >
          {{ product().title }}
        </a>

        <!-- Rating -->
        <div class="mb-2 mt-auto">
          <app-star-rating
            [rating]="product().ratingsAverage"
            [count]="product().ratingsQuantity"
          />
        </div>

        <!-- Price & Circular Green Add Button -->
        <div class="d-flex align-items-center justify-content-between pt-1">
          <div class="d-flex align-items-baseline flex-wrap gap-1">
            <span class="fw-bold text-fc" style="font-size: 0.95rem;">
              {{ displayPrice() | egpCurrency }}
            </span>
            @if (hasDiscount()) {
              <span class="text-muted text-decoration-line-through" style="font-size: 0.75rem;">
                {{ product().price | egpCurrency }}
              </span>
            }
          </div>

          <button
            type="button"
            class="btn btn-fc rounded-circle d-flex align-items-center justify-content-center p-0 shadow-sm"
            style="width: 34px; height: 34px;"
            [disabled]="adding()"
            aria-label="Add to cart"
            title="Add to cart"
            (click)="onAddToCart($event)"
          >
            @if (adding()) {
              <span class="spinner-border spinner-border-sm" role="status"></span>
            } @else {
              <i class="fa-solid fa-plus" style="font-size: 0.85rem;"></i>
            }
          </button>
        </div>
      </div>
    </article>
  `,
  styles: `
    article:hover .product-img {
      transform: scale(1.06);
    }
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();

  private readonly cart = inject(CartService);
  private readonly wishlist = inject(WishlistService);
  private readonly quickView = inject(QuickViewService);
  private readonly toast = inject(ToastService);

  readonly adding = signal(false);

  readonly isFavorite = computed(() => {
    const p = this.product();
    return this.wishlist.isInWishlist(p._id) || (p.id ? this.wishlist.isInWishlist(p.id) : false);
  });

  readonly hasDiscount = computed(() => {
    const p = this.product();
    return p.priceAfterDiscount != null && p.priceAfterDiscount < p.price;
  });

  readonly displayPrice = computed(() => {
    const p = this.product();
    return this.hasDiscount() ? (p.priceAfterDiscount as number) : p.price;
  });

  readonly discountPercent = computed(() => {
    const p = this.product();
    if (!this.hasDiscount()) return 0;
    return Math.round(((p.price - (p.priceAfterDiscount as number)) / p.price) * 100);
  });

  onAddToCart(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.adding()) return;
    this.adding.set(true);
    this.cart.addToCart(this.product()._id).subscribe({
      next: () => this.adding.set(false),
      error: (err: Error) => {
        this.adding.set(false);
        this.toast.error('Unable to add item', err.message || 'Out of stock or unavailable.');
      },
    });
  }

  onToggleWishlist(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.wishlist.toggleWishlist(this.product()._id).subscribe({
      error: (err: Error) => this.toast.error('Wishlist Error', err.message),
    });
  }

  onQuickView(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.quickView.open(this.product());
  }

  onCompare(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.toast.info('Compare', `"${this.product().title}" added to comparison view.`);
  }
}

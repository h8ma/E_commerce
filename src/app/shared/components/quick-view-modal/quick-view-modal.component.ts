import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { QuickViewService } from '../../../core/services/quick-view.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { EgpCurrencyPipe } from '../../pipes/egp-currency.pipe';
import { StarRatingComponent } from '../star-rating/star-rating.component';

@Component({
  selector: 'app-quick-view-modal',
  standalone: true,
  imports: [CommonModule, RouterLink, EgpCurrencyPipe, StarRatingComponent],
  template: `
    @if (quickView.selectedProduct(); as product) {
      <div
        class="modal d-block fade show"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        style="background: rgba(15, 23, 42, 0.55); z-index: 1080;"
        (click)="quickView.close()"
      >
        <div class="modal-dialog modal-dialog-centered modal-lg" (click)="$event.stopPropagation()">
          <div class="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
            <div class="modal-header border-0 pb-0">
              <span class="badge bg-fc-soft text-fc fw-semibold px-3 py-2 rounded-pill">
                {{ product.category.name }}
              </span>
              <button
                type="button"
                class="btn-close"
                aria-label="Close"
                (click)="quickView.close()"
              ></button>
            </div>
            <div class="modal-body p-4">
              <div class="row g-4 align-items-center">
                <div class="col-md-5 text-center">
                  <div class="bg-light rounded-4 p-3">
                    <img
                      [src]="product.imageCover"
                      [alt]="product.title"
                      class="img-fluid rounded-3"
                      style="max-height: 260px; object-fit: contain;"
                    />
                  </div>
                </div>
                <div class="col-md-7">
                  @if (product.brand?.name) {
                    <div class="text-fc small fw-bold text-uppercase mb-1">{{ product.brand.name }}</div>
                  }
                  <h4 class="fw-bold text-dark mb-2">{{ product.title }}</h4>
                  <div class="mb-3">
                    <app-star-rating
                      [rating]="product.ratingsAverage"
                      [count]="product.ratingsQuantity"
                    />
                  </div>
                  <div class="d-flex align-items-baseline gap-2 mb-3">
                    <span class="fs-3 fw-extrabold text-fc">
                      {{ (product.priceAfterDiscount ?? product.price) | egpCurrency }}
                    </span>
                    @if (product.priceAfterDiscount && product.priceAfterDiscount < product.price) {
                      <span class="text-muted text-decoration-line-through">
                        {{ product.price | egpCurrency }}
                      </span>
                    }
                  </div>
                  <p class="text-muted small mb-4 line-clamp-2">{{ product.description }}</p>

                  <div class="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      class="btn btn-fc px-4 py-2 rounded-3 flex-grow-1"
                      [disabled]="adding()"
                      (click)="addToCart(product._id)"
                    >
                      <i class="fa-solid fa-cart-plus me-2"></i>
                      {{ adding() ? 'Adding...' : 'Add to Cart' }}
                    </button>
                    <button
                      type="button"
                      class="btn btn-outline-danger px-3 py-2 rounded-3"
                      (click)="toggleWishlist(product._id)"
                      [attr.aria-label]="'Toggle wishlist'"
                    >
                      <i
                        [class]="
                          wishlist.isInWishlist(product._id)
                            ? 'fa-solid fa-heart text-danger'
                            : 'fa-regular fa-heart'
                        "
                      ></i>
                    </button>
                    <a
                      [routerLink]="['/products', product._id]"
                      (click)="quickView.close()"
                      class="btn btn-outline-secondary px-3 py-2 rounded-3"
                    >
                      Details
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class QuickViewModalComponent {
  readonly quickView = inject(QuickViewService);
  private readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  readonly adding = signal(false);

  addToCart(productId: string): void {
    this.adding.set(true);
    this.cart.addToCart(productId).subscribe({
      next: () => this.adding.set(false),
      error: () => this.adding.set(false),
    });
  }

  toggleWishlist(productId: string): void {
    this.wishlist.toggleWishlist(productId).subscribe();
  }
}

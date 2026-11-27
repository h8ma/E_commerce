import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { EgpCurrencyPipe } from '../../shared/pipes/egp-currency.pipe';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink, EgpCurrencyPipe],
  template: `
    <div class="bg-light bg-opacity-40 py-5 min-vh-100">
      <div class="container">
        <a routerLink="/products" class="text-decoration-none text-secondary small fw-semibold d-inline-flex align-items-center gap-2 mb-3">
          <i class="fa-solid fa-arrow-left"></i> Continue Shopping
        </a>

        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div class="d-flex align-items-center gap-3">
            <span
              class="rounded-4 bg-danger bg-opacity-10 text-danger d-inline-flex align-items-center justify-content-center"
              style="width: 48px; height: 48px;"
            >
              <i class="fa-solid fa-heart fs-5"></i>
            </span>
            <div>
              <h1 class="h3 fw-extrabold mb-0">My Wishlist</h1>
              <p class="text-muted small mb-0">Your saved favorite products</p>
            </div>
          </div>
          <span class="badge bg-white text-dark border rounded-pill px-3 py-2 shadow-sm">
            {{ wishlist.wishlistCount() }} items
          </span>
        </div>

        @if (wishlist.loading()) {
          <div class="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
            @for (n of [1, 2, 3, 4]; track n) {
              <div class="col"><div class="fc-skeleton" style="height: 290px;"></div></div>
            }
          </div>
        } @else if (wishlist.wishlistProducts().length === 0) {
          <div class="bg-white border border-dashed rounded-4 p-5 text-center">
            <div class="text-danger opacity-50 fs-1 mb-3"><i class="fa-regular fa-heart"></i></div>
            <h3 class="fw-bold mb-2">Your wishlist is empty</h3>
            <p class="text-muted small mb-4">Save the products you love — they'll be waiting right here.</p>
            <a routerLink="/products" class="btn btn-fc rounded-pill px-4">Explore Products</a>
          </div>
        } @else {
          <div class="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
            @for (product of wishlist.wishlistProducts(); track product._id) {
              <div class="col">
                <article class="fc-card h-100 d-flex flex-column p-3 position-relative">
                  <span class="badge bg-danger bg-opacity-10 text-danger position-absolute top-0 start-0 m-2 rounded-pill px-2 py-1" style="font-size: 0.7rem;">
                    <i class="fa-solid fa-heart me-1"></i>Saved
                  </span>

                  <a [routerLink]="['/products', product._id]" class="d-block bg-light rounded-3 mb-3 text-center" style="height: 190px;">
                    <img [src]="product.imageCover" [alt]="product.title" class="w-100 h-100 p-2" style="object-fit: contain;" />
                  </a>

                  @if (product.brand?.name) {
                    <div class="text-fc fw-bold text-uppercase" style="font-size: 0.7rem;">{{ product.brand.name }}</div>
                  }

                  <a [routerLink]="['/products', product._id]" class="text-dark fw-semibold text-decoration-none line-clamp-2 small mb-2">
                    {{ product.title }}
                  </a>

                  <div class="fw-extrabold text-fc mb-3 mt-auto">
                    {{ (product.priceAfterDiscount ?? product.price) | egpCurrency }}
                  </div>

                  <div class="d-flex gap-2">
                    <button
                      type="button"
                      class="btn btn-fc btn-sm flex-grow-1 rounded-3"
                      [disabled]="addingId() === product._id"
                      (click)="addToCart(product._id)"
                    >
                      <i class="fa-solid fa-cart-plus me-1"></i>
                      {{ addingId() === product._id ? 'Adding...' : 'Add to Cart' }}
                    </button>
                    <button
                      type="button"
                      class="btn btn-outline-danger btn-sm rounded-3"
                      (click)="remove(product._id)"
                      aria-label="Remove from wishlist"
                    >
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </article>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class WishlistComponent implements OnInit {
  readonly wishlist = inject(WishlistService);
  private readonly cart = inject(CartService);
  readonly addingId = signal<string | null>(null);

  ngOnInit(): void {
    this.wishlist.loadWishlist().subscribe();
  }

  addToCart(productId: string): void {
    this.addingId.set(productId);
    this.cart.addToCart(productId).subscribe({
      next: () => this.addingId.set(null),
      error: () => this.addingId.set(null),
    });
  }

  remove(productId: string): void {
    this.wishlist.removeFromWishlist(productId).subscribe();
  }
}

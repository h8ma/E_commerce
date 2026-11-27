import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Product } from '../../core/models/ecommerce.models';
import { ProductsService } from '../../core/services/products.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-deals',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  template: `
    <div class="bg-light bg-opacity-50 py-5 min-vh-100">
      <div class="container">
        <div class="rounded-4 p-4 p-md-5 text-white mb-5 shadow-sm" style="background: linear-gradient(135deg, #10b981 0%, #047857 100%);">
          <span class="badge bg-white bg-opacity-25 rounded-pill px-3 py-2 mb-2">🔥 Limited Time Offers</span>
          <h1 class="fw-extrabold mb-2">Today's Best Deals</h1>
          <p class="opacity-90 mb-3">Save big on top-rated products. Use codes <strong>ORGANIC40</strong> or <strong>FRESH25</strong> in your cart preview.</p>
        </div>

        @if (loading()) {
          <div class="row row-cols-2 row-cols-md-4 row-cols-lg-5 g-3">
            @for (n of [1, 2, 3, 4, 5]; track n) {
              <div class="col"><div class="fc-skeleton" style="height: 300px;"></div></div>
            }
          </div>
        } @else {
          <div class="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-3">
            @for (product of dealProducts(); track product._id) {
              <div class="col"><app-product-card [product]="product" /></div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class DealsComponent implements OnInit {
  private readonly productsService = inject(ProductsService);
  readonly dealProducts = signal<Product[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.productsService.getProducts({ limit: 40 }).subscribe({
      next: (res) => {
        const all = res.data ?? [];
        const discounted = all.filter((p) => p.priceAfterDiscount != null && p.priceAfterDiscount < p.price);
        this.dealProducts.set(discounted.length > 0 ? discounted : all.slice(0, 15));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

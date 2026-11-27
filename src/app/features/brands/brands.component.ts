import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Brand, Product } from '../../core/models/ecommerce.models';
import { BrandsService } from '../../core/services/brands.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  template: `
    <div class="bg-light bg-opacity-50 py-5 min-vh-100">
      <div class="container">
        <div class="mb-4">
          <p class="text-fc fw-bold small text-uppercase mb-1">Our Collections</p>
          <h1 class="fc-section-heading">
            Explore Our <span class="text-fc ms-1">Brands</span>
          </h1>
          <p class="text-muted small mt-2">Discover your favorite brands and click any brand to view its products.</p>
        </div>

        @if (loadingBrands()) {
          <div class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
            @for (n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; track n) {
              <div class="col"><div class="fc-skeleton" style="height: 145px;"></div></div>
            }
          </div>
        } @else {
          <div class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
            @for (brand of brands(); track brand._id) {
              <div class="col">
                <button
                  type="button"
                  class="fc-card w-100 h-100 p-3 text-center d-flex flex-column align-items-center justify-content-center"
                  [class.border-success]="selectedBrand()?._id === brand._id"
                  [class.bg-fc-soft]="selectedBrand()?._id === brand._id"
                  (click)="onSelectBrand(brand)"
                >
                  <img
                    [src]="brand.image"
                    [alt]="brand.name"
                    class="img-fluid mb-2"
                    style="height: 75px; object-fit: contain;"
                  />
                  <div class="fw-bold text-dark small">{{ brand.name }}</div>
                  <span class="text-fc mt-1" style="font-size: 0.72rem;">
                    {{ selectedBrand()?._id === brand._id ? 'Selected' : 'View Products' }}
                  </span>
                </button>
              </div>
            }
          </div>
        }

        @if (selectedBrand(); as brand) {
          <section class="mt-5 pt-4 border-top">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
              <div>
                <p class="text-fc fw-semibold small mb-0">Brand Collection</p>
                <h2 class="fw-extrabold text-dark mb-0">{{ brand.name }}</h2>
              </div>
              <button
                type="button"
                class="btn btn-outline-secondary btn-sm rounded-pill px-3"
                (click)="clearSelection()"
              >
                Clear Selection
              </button>
            </div>

            @if (loadingProducts()) {
              <div class="row row-cols-2 row-cols-md-4 g-3">
                @for (n of [1, 2, 3, 4]; track n) {
                  <div class="col"><div class="fc-skeleton" style="height: 290px;"></div></div>
                }
              </div>
            } @else if (brandProducts().length === 0) {
              <div class="bg-white border rounded-4 p-5 text-center">
                <h5 class="fw-bold">No products available for {{ brand.name }}</h5>
              </div>
            } @else {
              <div class="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-3">
                @for (product of brandProducts(); track product._id) {
                  <div class="col"><app-product-card [product]="product" /></div>
                }
              </div>
            }
          </section>
        }
      </div>
    </div>
  `,
})
export class BrandsComponent implements OnInit {
  private readonly brandsService = inject(BrandsService);

  readonly brands = signal<Brand[]>([]);
  readonly selectedBrand = signal<Brand | null>(null);
  readonly brandProducts = signal<Product[]>([]);
  readonly loadingBrands = signal(true);
  readonly loadingProducts = signal(false);

  ngOnInit(): void {
    this.brandsService.getBrands().subscribe({
      next: (res) => {
        this.brands.set(res.data ?? []);
        this.loadingBrands.set(false);
      },
      error: () => this.loadingBrands.set(false),
    });
  }

  onSelectBrand(brand: Brand): void {
    this.selectedBrand.set(brand);
    this.loadingProducts.set(true);
    this.brandsService.getProductsByBrand(brand._id).subscribe({
      next: (res) => {
        this.brandProducts.set(res.data ?? []);
        this.loadingProducts.set(false);
      },
      error: () => {
        this.brandProducts.set([]);
        this.loadingProducts.set(false);
      },
    });
  }

  clearSelection(): void {
    this.selectedBrand.set(null);
    this.brandProducts.set([]);
  }
}

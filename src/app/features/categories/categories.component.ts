import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Category, Product, SubCategory } from '../../core/models/ecommerce.models';
import { CategoriesService } from '../../core/services/categories.service';
import { ProductsService } from '../../core/services/products.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  template: `
    <div class="bg-light bg-opacity-50 py-5 min-vh-100">
      <div class="container">
        <div class="mb-4">
          <p class="text-fc fw-bold small text-uppercase mb-1">Browse Store</p>
          <h1 class="fc-section-heading">
            Explore <span class="text-fc ms-1">Categories</span>
          </h1>
        </div>

        <!-- Categories Grid -->
        @if (loadingCategories()) {
          <div class="row row-cols-2 row-cols-md-4 row-cols-lg-5 g-3 mb-5">
            @for (n of [1, 2, 3, 4, 5]; track n) {
              <div class="col"><div class="fc-skeleton" style="height: 170px;"></div></div>
            }
          </div>
        } @else {
          <div class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3 mb-5">
            @for (cat of categories(); track cat._id) {
              <div class="col">
                <a
                  [routerLink]="['/categories', cat._id]"
                  class="fc-card d-block text-decoration-none overflow-hidden h-100"
                  [class.border-success]="selectedCategory()?._id === cat._id"
                  [class.border-2]="selectedCategory()?._id === cat._id"
                >
                  <div class="bg-light" style="height: 150px;">
                    <img [src]="cat.image" [alt]="cat.name" class="w-100 h-100" style="object-fit: cover;" />
                  </div>
                  <div class="p-3 text-center">
                    <h6 class="fw-bold text-dark mb-0">{{ cat.name }}</h6>
                  </div>
                </a>
              </div>
            }
          </div>
        }

        <!-- Selected Category Details, Subcategories & Products -->
        @if (selectedCategory(); as cat) {
          <section class="pt-3 border-top">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div>
                <h2 class="fw-extrabold text-dark mb-1">{{ cat.name }} Collection</h2>
                <p class="text-muted small mb-0">Subcategories &amp; products in {{ cat.name }}</p>
              </div>
              <a routerLink="/categories" class="btn btn-outline-secondary btn-sm rounded-pill px-3">
                Clear Selection
              </a>
            </div>

            @if (subCategories().length > 0) {
              <div class="d-flex flex-wrap gap-2 mb-4">
                @for (sub of subCategories(); track sub._id) {
                  <span class="badge bg-white text-dark border rounded-pill px-3 py-2 fw-medium shadow-sm">
                    {{ sub.name }}
                  </span>
                }
              </div>
            }

            @if (loadingProducts()) {
              <div class="row row-cols-2 row-cols-md-4 row-cols-lg-5 g-3">
                @for (n of [1, 2, 3, 4, 5]; track n) {
                  <div class="col"><div class="fc-skeleton" style="height: 290px;"></div></div>
                }
              </div>
            } @else if (products().length === 0) {
              <div class="bg-white border rounded-4 p-5 text-center">
                <h5 class="fw-bold">No products in this category yet</h5>
                <a routerLink="/products" class="btn btn-fc btn-sm rounded-pill mt-2 px-4">Explore All Products</a>
              </div>
            } @else {
              <div class="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-3">
                @for (product of products(); track product._id) {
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
export class CategoriesComponent implements OnInit {
  private readonly categoriesService = inject(CategoriesService);
  private readonly productsService = inject(ProductsService);
  private readonly route = inject(ActivatedRoute);

  readonly categories = signal<Category[]>([]);
  readonly selectedCategory = signal<Category | null>(null);
  readonly subCategories = signal<SubCategory[]>([]);
  readonly products = signal<Product[]>([]);
  readonly loadingCategories = signal(true);
  readonly loadingProducts = signal(false);

  ngOnInit(): void {
    this.categoriesService.getCategories().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.categories.set(list);
        this.loadingCategories.set(false);
        const currentId = this.route.snapshot.paramMap.get('id');
        if (currentId) {
          this.selectCategoryById(currentId, list);
        }
      },
      error: () => this.loadingCategories.set(false),
    });

    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.selectedCategory.set(null);
        this.subCategories.set([]);
        this.products.set([]);
        return;
      }
      if (this.categories().length > 0) {
        this.selectCategoryById(id, this.categories());
      }
    });
  }

  private selectCategoryById(id: string, list: Category[]): void {
    const match = list.find((c) => c._id === id) ?? null;
    this.selectedCategory.set(match);
    this.loadingProducts.set(true);

    forkJoin({
      subs: this.categoriesService.getSubCategories(id),
      prods: this.productsService.getProducts({ category: id, limit: 40 }),
    }).subscribe({
      next: ({ subs, prods }) => {
        this.subCategories.set(subs.data ?? []);
        this.products.set(prods.data ?? []);
        this.loadingProducts.set(false);
      },
      error: () => this.loadingProducts.set(false),
    });
  }
}

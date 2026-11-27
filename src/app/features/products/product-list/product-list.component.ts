import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Brand, Category, PaginationMetadata, Product } from '../../../core/models/ecommerce.models';
import { BrandsService } from '../../../core/services/brands.service';
import { CategoriesService } from '../../../core/services/categories.service';
import { ProductsService } from '../../../core/services/products.service';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly brandsService = inject(BrandsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly brands = signal<Brand[]>([]);
  readonly metadata = signal<PaginationMetadata | null>(null);
  readonly loading = signal<boolean>(true);

  keyword = '';
  selectedCategory = '';
  selectedBrand = '';
  sortBy = '';
  minPrice?: number;
  maxPrice?: number;
  currentPage = 1;
  readonly limit = 20;

  ngOnInit(): void {
    forkJoin({
      categories: this.categoriesService.getCategories(),
      brands: this.brandsService.getBrands(),
    }).subscribe({
      next: ({ categories, brands }) => {
        this.categories.set(categories.data ?? []);
        this.brands.set(brands.data ?? []);
      },
    });

    this.route.queryParamMap.subscribe((params) => {
      this.keyword = params.get('keyword') ?? '';
      this.selectedCategory = params.get('category') ?? '';
      this.selectedBrand = params.get('brand') ?? '';
      this.sortBy = params.get('sort') ?? '';
      this.currentPage = Number(params.get('page') ?? 1) || 1;
      this.fetchProducts();
    });
  }

  fetchProducts(): void {
    this.loading.set(true);
    this.productsService
      .getProducts({
        page: this.currentPage,
        limit: this.limit,
        keyword: this.keyword,
        category: this.selectedCategory || undefined,
        brand: this.selectedBrand || undefined,
        sort: this.sortBy || undefined,
        priceGte: this.minPrice,
        priceLte: this.maxPrice,
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.data ?? []);
          this.metadata.set(res.metadata ?? null);
          this.loading.set(false);
        },
        error: () => {
          this.products.set([]);
          this.loading.set(false);
        },
      });
  }

  applyFilters(resetPage = true): void {
    if (resetPage) this.currentPage = 1;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        keyword: this.keyword.trim() || null,
        category: this.selectedCategory || null,
        brand: this.selectedBrand || null,
        sort: this.sortBy || null,
        page: this.currentPage > 1 ? this.currentPage : null,
      },
    });
  }

  clearFilters(): void {
    this.keyword = '';
    this.selectedCategory = '';
    this.selectedBrand = '';
    this.sortBy = '';
    this.minPrice = undefined;
    this.maxPrice = undefined;
    this.currentPage = 1;
    void this.router.navigate(['/products']);
  }

  goToPage(page: number): void {
    const total = this.metadata()?.numberOfPages ?? 1;
    if (page < 1 || page > total) return;
    this.currentPage = page;
    this.applyFilters(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  pagesArray(): number[] {
    const count = this.metadata()?.numberOfPages ?? 1;
    return Array.from({ length: count }, (_, i) => i + 1);
  }
}

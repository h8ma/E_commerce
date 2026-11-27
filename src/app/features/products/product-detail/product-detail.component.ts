import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { Product } from '../../../core/models/ecommerce.models';
import { CartService } from '../../../core/services/cart.service';
import { ProductsService } from '../../../core/services/products.service';
import { ToastService } from '../../../core/services/toast.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { EgpCurrencyPipe } from '../../../shared/pipes/egp-currency.pipe';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, EgpCurrencyPipe, StarRatingComponent, ProductCardComponent],
  templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productsService = inject(ProductsService);
  private readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly toast = inject(ToastService);

  readonly product = signal<Product | null>(null);
  readonly relatedProducts = signal<Product[]>([]);
  readonly selectedImage = signal<string>('');
  readonly loading = signal<boolean>(true);
  readonly adding = signal<boolean>(false);
  quantity = 1;

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          this.loading.set(true);
          this.quantity = 1;
          return this.productsService.getProductById(params.get('id') ?? '');
        })
      )
      .subscribe({
        next: (res) => {
          const item = res.data;
          this.product.set(item);
          this.selectedImage.set(item.imageCover);
          this.loading.set(false);

          if (item.category?._id) {
            this.productsService.getProducts({ category: item.category._id, limit: 6 }).subscribe({
              next: (rel) => {
                this.relatedProducts.set((rel.data ?? []).filter((p) => p._id !== item._id).slice(0, 5));
              },
            });
          }
        },
        error: () => {
          this.product.set(null);
          this.loading.set(false);
        },
      });
  }

  allImages(): string[] {
    const p = this.product();
    if (!p) return [];
    const list = [p.imageCover, ...(p.images ?? [])];
    return Array.from(new Set(list));
  }

  hasDiscount(): boolean {
    const p = this.product();
    return Boolean(p && p.priceAfterDiscount != null && p.priceAfterDiscount < p.price);
  }

  displayPrice(): number {
    const p = this.product();
    if (!p) return 0;
    return this.hasDiscount() ? (p.priceAfterDiscount as number) : p.price;
  }

  changeQty(delta: number): void {
    const next = this.quantity + delta;
    if (next >= 1) this.quantity = next;
  }

  addToCart(): void {
    const p = this.product();
    if (!p || this.adding()) return;
    this.adding.set(true);

    this.cart.addToCart(p._id).subscribe({
      next: () => {
        if (this.quantity > 1) {
          const existing = this.cart.cartItems().find((entry) => entry.product._id === p._id);
          const targetCount = existing ? existing.count + (this.quantity - 1) : this.quantity;
          this.cart.updateQuantity(p._id, targetCount).subscribe({
            next: () => this.adding.set(false),
            error: () => this.adding.set(false),
          });
        } else {
          this.adding.set(false);
        }
      },
      error: (err: Error) => {
        this.adding.set(false);
        this.toast.error('Error', err.message || 'Could not add product to cart');
      },
    });
  }

  toggleWishlist(): void {
    const p = this.product();
    if (!p) return;
    this.wishlist.toggleWishlist(p._id).subscribe();
  }
}

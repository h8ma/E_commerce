import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, catchError, of, tap } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { ApiListResponse, Product, WishlistMutationResponse } from '../models/ecommerce.models';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly wishlistProducts = signal<Product[]>([]);
  readonly loading = signal<boolean>(false);

  readonly wishlistIds = computed(() => {
    const ids = new Set<string>();
    for (const item of this.wishlistProducts()) {
      ids.add(item._id);
      if (item.id) ids.add(item.id);
    }
    return ids;
  });

  readonly wishlistCount = computed(() => this.wishlistProducts().length);

  isInWishlist(productId: string): boolean {
    return this.wishlistIds().has(productId);
  }

  loadWishlist(): Observable<ApiListResponse<Product> | null> {
    if (!this.auth.isAuthenticated()) {
      this.resetLocalState();
      return of(null);
    }

    this.loading.set(true);
    return this.http
      .get<ApiListResponse<Product>>(`${API_CONFIG.baseUrlV1}/wishlist`, {
        headers: { 'X-Skip-Loader': 'true' },
      })
      .pipe(
        tap((res) => {
          this.wishlistProducts.set(Array.isArray(res.data) ? res.data : []);
          this.loading.set(false);
        }),
        catchError(() => {
          this.wishlistProducts.set([]);
          this.loading.set(false);
          return of(null);
        })
      );
  }

  toggleWishlist(productId: string): Observable<WishlistMutationResponse> {
    if (!this.auth.isAuthenticated()) {
      this.toast.warning('Sign in required', 'Please sign in to manage your wishlist.');
      void this.router.navigate(['/login']);
      return EMPTY;
    }

    if (this.isInWishlist(productId)) {
      return this.removeFromWishlist(productId);
    }

    return this.addToWishlist(productId);
  }

  addToWishlist(productId: string): Observable<WishlistMutationResponse> {
    return this.http
      .post<WishlistMutationResponse>(`${API_CONFIG.baseUrlV1}/wishlist`, { productId })
      .pipe(
        tap(() => {
          this.toast.success('Saved!', 'Added to your wishlist.');
          this.loadWishlist().subscribe();
        })
      );
  }

  removeFromWishlist(productId: string): Observable<WishlistMutationResponse> {
    return this.http
      .delete<WishlistMutationResponse>(`${API_CONFIG.baseUrlV1}/wishlist/${productId}`)
      .pipe(
        tap(() => {
          this.wishlistProducts.update((items) =>
            items.filter((item) => item._id !== productId && item.id !== productId)
          );
          this.toast.info('Removed', 'Removed from your wishlist.');
        })
      );
  }

  resetLocalState(): void {
    this.wishlistProducts.set([]);
  }
}

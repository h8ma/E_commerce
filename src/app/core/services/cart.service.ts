import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, catchError, of, tap } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { CartProductEntry, CartResponse } from '../models/ecommerce.models';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly cartItems = signal<CartProductEntry[]>([]);
  readonly cartCount = signal<number>(0);
  readonly totalPrice = signal<number>(0);
  readonly cartId = signal<string>('');
  readonly loading = signal<boolean>(false);

  loadCart(): Observable<CartResponse | null> {
    if (!this.auth.isAuthenticated()) {
      this.resetLocalState();
      return of(null);
    }

    this.loading.set(true);
    return this.http
      .get<CartResponse>(`${API_CONFIG.baseUrlV1}/cart`, {
        headers: { 'X-Skip-Loader': 'true' },
      })
      .pipe(
        tap((res) => {
          this.applyCartResponse(res);
          this.loading.set(false);
        }),
        catchError(() => {
          this.resetLocalState();
          this.loading.set(false);
          return of(null);
        })
      );
  }

  addToCart(productId: string): Observable<CartResponse> {
    if (!this.auth.isAuthenticated()) {
      this.toast.warning('Sign in required', 'Please sign in to add items to your cart.');
      void this.router.navigate(['/login']);
      return EMPTY;
    }

    return this.http
      .post<CartResponse>(`${API_CONFIG.baseUrlV1}/cart`, { productId })
      .pipe(
        tap((res) => {
          this.applyCartResponse(res);
          this.toast.success('Added to Cart', 'Product added to your cart successfully.');
        })
      );
  }

  updateQuantity(productId: string, count: number): Observable<CartResponse> {
    return this.http
      .put<CartResponse>(`${API_CONFIG.baseUrlV1}/cart/${productId}`, { count })
      .pipe(tap((res) => this.applyCartResponse(res)));
  }

  removeItem(productId: string): Observable<CartResponse> {
    return this.http
      .delete<CartResponse>(`${API_CONFIG.baseUrlV1}/cart/${productId}`)
      .pipe(
        tap((res) => {
          this.applyCartResponse(res);
          this.toast.info('Removed', 'Item removed from your cart.');
        })
      );
  }

  clearCart(): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${API_CONFIG.baseUrlV1}/cart`)
      .pipe(
        tap(() => {
          this.resetLocalState();
          this.toast.info('Cart Cleared', 'All items removed from your cart.');
        })
      );
  }

  resetLocalState(): void {
    this.cartItems.set([]);
    this.cartCount.set(0);
    this.totalPrice.set(0);
    this.cartId.set('');
  }

  private applyCartResponse(res: CartResponse): void {
    const products = res.data?.products ?? [];
    this.cartItems.set(products);
    this.cartCount.set(res.numOfCartItems ?? products.reduce((sum, item) => sum + item.count, 0));
    this.totalPrice.set(res.data?.totalCartPrice ?? 0);
    this.cartId.set(res.cartId ?? res.data?._id ?? '');
  }
}

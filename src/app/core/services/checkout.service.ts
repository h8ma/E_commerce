import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { ShippingAddress } from '../models/ecommerce.models';

export interface CashCheckoutResponse {
  status: string;
  data?: Record<string, unknown>;
  message?: string;
}

export interface StripeSessionResponse {
  status: string;
  session?: {
    url: string;
  };
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly http = inject(HttpClient);

  checkoutCash(cartId: string, shippingAddress: ShippingAddress): Observable<CashCheckoutResponse> {
    return this.http.post<CashCheckoutResponse>(`${API_CONFIG.baseUrlV2}/orders/${cartId}`, {
      shippingAddress,
    });
  }

  checkoutCardSession(cartId: string, shippingAddress: ShippingAddress): Observable<StripeSessionResponse> {
    const returnUrl = encodeURIComponent(window.location.origin);
    return this.http.post<StripeSessionResponse>(
      `${API_CONFIG.baseUrlV1}/orders/checkout-session/${cartId}?url=${returnUrl}`,
      { shippingAddress }
    );
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { Order } from '../models/ecommerce.models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  getUserOrders(): Observable<Order[]> {
    const userId = this.auth.getUserId();
    if (!userId) {
      return throwError(() => new Error('Please sign in to view your orders.'));
    }

    return this.http
      .get<Order[] | { data?: Order[] }>(`${API_CONFIG.baseUrlV1}/orders/user/${userId}`)
      .pipe(map((payload) => (Array.isArray(payload) ? payload : payload?.data ?? [])));
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order } from '../../core/models/ecommerce.models';
import { OrdersService } from '../../core/services/orders.service';
import { EgpCurrencyPipe } from '../../shared/pipes/egp-currency.pipe';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, EgpCurrencyPipe],
  template: `
    <div class="bg-light bg-opacity-50 py-5 min-vh-100">
      <div class="container" style="max-width: 980px;">
        <div class="mb-4">
          <h1 class="fc-section-heading">
            My <span class="text-fc ms-1">Orders</span>
          </h1>
          <p class="text-muted small mt-1">Track and manage all your FreshCart orders</p>
        </div>

        @if (loading()) {
          @for (n of [1, 2]; track n) {
            <div class="fc-skeleton mb-3" style="height: 180px;"></div>
          }
        } @else if (error()) {
          <div class="alert alert-danger rounded-4">{{ error() }}</div>
        } @else if (orders().length === 0) {
          <div class="bg-white border border-dashed rounded-4 p-5 text-center">
            <div class="fs-1 mb-2">📦</div>
            <h4 class="fw-bold">No orders yet</h4>
            <p class="text-muted small mb-4">When you place an order, it will appear right here.</p>
            <a routerLink="/products" class="btn btn-fc rounded-pill px-4">Start Shopping</a>
          </div>
        } @else {
          <div class="d-flex flex-column gap-4">
            @for (order of orders(); track order._id) {
              <article class="bg-white border rounded-4 overflow-hidden shadow-sm">
                <div class="bg-light px-4 py-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <div>
                    <span class="text-muted text-uppercase fw-semibold" style="font-size: 0.7rem;">Order ID</span>
                    <div class="fw-bold font-monospace small">#{{ order._id }}</div>
                  </div>
                  <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-white text-dark border text-uppercase">{{ order.paymentMethodType }}</span>
                    <span
                      class="badge rounded-pill px-3 py-2"
                      [class.bg-success]="order.isPaid"
                      [class.bg-warning]="!order.isPaid"
                      [class.text-dark]="!order.isPaid"
                    >
                      {{ order.isPaid ? '✓ Paid' : '⏳ Pending' }}
                    </span>
                  </div>
                </div>

                <div class="p-4">
                  <div class="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3">
                    @for (item of order.cartItems; track item._id) {
                      <div class="col">
                        <div class="border rounded-3 bg-light p-2 h-100">
                          <img
                            [src]="item.product.imageCover"
                            [alt]="item.product.title"
                            class="w-100 bg-white rounded-2 p-1 mb-2"
                            style="height: 80px; object-fit: contain;"
                          />
                          <div class="fw-semibold small line-clamp-2 mb-1">{{ item.product.title }}</div>
                          <div class="text-muted" style="font-size: 0.75rem;">
                            Qty: {{ item.count }} · {{ item.price | egpCurrency }}
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                </div>

                <div class="bg-light px-4 py-3 border-top d-flex justify-content-between align-items-center">
                  <span class="small text-muted">{{ order.cartItems.length }} items</span>
                  <div>
                    <span class="small text-muted me-2">Total:</span>
                    <span class="fs-5 fw-extrabold text-fc">{{ order.totalOrderPrice | egpCurrency }}</span>
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class OrdersComponent implements OnInit {
  private readonly ordersService = inject(OrdersService);
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.ordersService.getUserOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message || 'Failed to load orders.');
        this.loading.set(false);
      },
    });
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface CompletedOrderSnapshot {
  response: Record<string, unknown>;
  shippingAddress: {
    city: string;
    phone: string;
    details: string;
    postalCode?: string;
  };
}

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="bg-light py-5 min-vh-100 d-flex align-items-center">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-8 col-lg-6">
            @if (!orderData()) {
              <div class="bg-white border rounded-4 p-5 text-center shadow-sm">
                <h2 class="fw-bold mb-2">Order Information Unavailable</h2>
                <p class="text-muted small mb-4">View your placed orders from your Order History page.</p>
                <div class="d-flex justify-content-center gap-2">
                  <a routerLink="/orders" class="btn btn-fc rounded-3 px-4">My Orders</a>
                  <a routerLink="/" class="btn btn-outline-secondary rounded-3 px-4">Back to Home</a>
                </div>
              </div>
            } @else {
              @let snap = orderData()!;
              <div class="bg-white border rounded-4 p-4 p-sm-5 shadow-lg">
                <div class="text-center mb-4">
                  <div
                    class="mx-auto mb-3 rounded-circle bg-fc-soft text-fc d-inline-flex align-items-center justify-content-center"
                    style="width: 72px; height: 72px;"
                  >
                    <i class="fa-solid fa-check fs-2"></i>
                  </div>
                  <h1 class="h3 fw-extrabold text-dark">Order Confirmed!</h1>
                  <p class="text-muted small mb-0">Thank you! Your order has been placed successfully.</p>
                </div>

                <div class="rounded-3 border border-success border-opacity-25 bg-fc-soft p-3 mb-4">
                  <div class="small text-muted">Order Reference</div>
                  <div class="fw-bold text-fc fs-5">{{ orderId() }}</div>
                </div>

                <h6 class="fw-bold mb-2">Shipping Details</h6>
                <div class="border rounded-3 p-3 small d-flex flex-column gap-2 mb-4">
                  <div><span class="text-muted">City:</span> <strong>{{ snap.shippingAddress.city }}</strong></div>
                  <div><span class="text-muted">Phone:</span> <strong>{{ snap.shippingAddress.phone }}</strong></div>
                  <div><span class="text-muted">Address:</span> <strong>{{ snap.shippingAddress.details }}</strong></div>
                  @if (snap.shippingAddress.postalCode) {
                    <div><span class="text-muted">Postal Code:</span> <strong>{{ snap.shippingAddress.postalCode }}</strong></div>
                  }
                </div>

                <div class="d-flex flex-column flex-sm-row gap-2">
                  <a routerLink="/orders" class="btn btn-fc flex-grow-1 rounded-3 fw-bold">View My Orders</a>
                  <a routerLink="/" class="btn btn-outline-secondary flex-grow-1 rounded-3 fw-bold">Continue Shopping</a>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class OrderSuccessComponent implements OnInit {
  readonly orderData = signal<CompletedOrderSnapshot | null>(null);
  readonly orderId = signal<string>('Confirmed');

  ngOnInit(): void {
    try {
      const raw = sessionStorage.getItem('freshcart_completed_order');
      if (!raw) return;
      const parsed = JSON.parse(raw) as CompletedOrderSnapshot;
      this.orderData.set(parsed);

      const dataObj = (parsed.response?.['data'] as Record<string, unknown> | undefined) ?? parsed.response;
      const id = dataObj?.['_id'] ?? dataObj?.['id'];
      if (id) this.orderId.set(`#${String(id)}`);
    } catch {
      this.orderData.set(null);
    }
  }
}

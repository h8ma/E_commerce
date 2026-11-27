import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserAddress } from '../../core/models/ecommerce.models';
import { CartService } from '../../core/services/cart.service';
import { CheckoutService } from '../../core/services/checkout.service';
import { ToastService } from '../../core/services/toast.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="bg-fc-soft py-5 min-vh-100 d-flex align-items-center">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-8 col-lg-6">
            <div class="bg-white border rounded-4 p-4 p-sm-5 shadow-lg">
              <div class="text-center mb-4">
                <div
                  class="mx-auto mb-3 rounded-4 bg-fc-soft text-fc d-inline-flex align-items-center justify-content-center"
                  style="width: 60px; height: 60px;"
                >
                  <i [class]="mode() === 'cash' ? 'fa-solid fa-truck fs-3' : 'fa-regular fa-credit-card fs-3'"></i>
                </div>
                <h1 class="h4 fw-extrabold text-dark mb-1">
                  {{ mode() === 'cash' ? 'Cash on Delivery' : 'Pay with Card (Stripe)' }}
                </h1>
                <p class="text-muted small mb-0">Enter your shipping address details below</p>
              </div>

              @if (savedAddresses().length > 0) {
                <div class="mb-3">
                  <div class="small fw-semibold text-secondary mb-2">Use a saved address:</div>
                  <div class="d-flex flex-wrap gap-2">
                    @for (addr of savedAddresses(); track addr._id ?? addr.name) {
                      <button
                        type="button"
                        class="btn btn-outline-success btn-sm rounded-pill"
                        (click)="fillFromSaved(addr)"
                      >
                        {{ addr.name }} ({{ addr.city }})
                      </button>
                    }
                  </div>
                </div>
              }

              <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
                <div class="mb-3">
                  <label class="form-label small fw-semibold">City</label>
                  <input
                    type="text"
                    class="form-control"
                    formControlName="city"
                    placeholder="Cairo"
                    [class.is-invalid]="form.controls.city.touched && form.controls.city.invalid"
                  />
                  @if (form.controls.city.touched && form.controls.city.invalid) {
                    <div class="invalid-feedback">City is required (min 2 characters).</div>
                  }
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-semibold">Phone Number</label>
                  <input
                    type="tel"
                    class="form-control"
                    formControlName="phone"
                    placeholder="01000000000"
                    [class.is-invalid]="form.controls.phone.touched && form.controls.phone.invalid"
                  />
                  @if (form.controls.phone.touched && form.controls.phone.invalid) {
                    <div class="invalid-feedback">Enter a valid Egyptian phone number.</div>
                  }
                </div>

                @if (mode() === 'cash') {
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Postal Code</label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="postalCode"
                      placeholder="11511"
                    />
                  </div>
                }

                <div class="mb-4">
                  <label class="form-label small fw-semibold">Address Details</label>
                  <textarea
                    rows="3"
                    class="form-control"
                    formControlName="details"
                    placeholder="Street name, building number, floor, apartment..."
                    [class.is-invalid]="form.controls.details.touched && form.controls.details.invalid"
                  ></textarea>
                  @if (form.controls.details.touched && form.controls.details.invalid) {
                    <div class="invalid-feedback">Address details must be at least 5 characters.</div>
                  }
                </div>

                <button type="submit" class="btn btn-fc w-100 py-2 rounded-3 fw-bold" [disabled]="submitting()">
                  {{
                    submitting()
                      ? 'Processing...'
                      : mode() === 'cash'
                        ? 'Confirm Cash Order'
                        : 'Proceed to Stripe Payment'
                  }}
                </button>
              </form>

              <div class="text-center mt-3">
                <a routerLink="/cart" class="small text-secondary text-decoration-none">
                  <i class="fa-solid fa-arrow-left me-1"></i>Back to Cart
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CheckoutComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly checkout = inject(CheckoutService);
  private readonly cart = inject(CartService);
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);

  readonly mode = signal<'cash' | 'card'>('cash');
  readonly submitting = signal(false);
  readonly savedAddresses = signal<UserAddress[]>([]);
  private cartId = '';

  readonly form = this.fb.nonNullable.group({
    city: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^(010|011|012|015)[0-9]{8}$/)]],
    postalCode: ['11511'],
    details: ['', [Validators.required, Validators.minLength(5)]],
  });

  ngOnInit(): void {
    const routeMode = this.route.snapshot.data['mode'] as 'cash' | 'card' | undefined;
    this.mode.set(routeMode === 'card' ? 'card' : 'cash');
    this.cartId = this.route.snapshot.paramMap.get('cartId') ?? this.cart.cartId();

    this.userService.getAddresses().subscribe({
      next: (list) => this.savedAddresses.set(list),
      error: () => this.savedAddresses.set([]),
    });
  }

  fillFromSaved(addr: UserAddress): void {
    this.form.patchValue({
      city: addr.city,
      phone: addr.phone,
      details: addr.details,
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.cartId) {
      this.toast.error('Cart Missing', 'Unable to find your cart ID.');
      return;
    }

    const values = this.form.getRawValue();
    this.submitting.set(true);

    if (this.mode() === 'cash') {
      this.checkout.checkoutCash(this.cartId, values).subscribe({
        next: (response) => {
          this.submitting.set(false);
          sessionStorage.setItem(
            'freshcart_completed_order',
            JSON.stringify({ response, shippingAddress: values })
          );
          this.cart.resetLocalState();
          void this.router.navigate(['/checkout/success']);
        },
        error: (err: Error) => {
          this.submitting.set(false);
          this.toast.error('Order Failed', err.message || 'Could not place order.');
        },
      });
    } else {
      this.checkout
        .checkoutCardSession(this.cartId, {
          city: values.city,
          phone: values.phone,
          details: values.details,
        })
        .subscribe({
          next: (response) => {
            this.submitting.set(false);
            if (response.session?.url) {
              window.location.href = response.session.url;
            } else {
              this.toast.error('Payment Error', 'Payment URL was not returned.');
            }
          },
          error: (err: Error) => {
            this.submitting.set(false);
            this.toast.error('Checkout Failed', err.message || 'Unable to start card session.');
          },
        });
    }
  }
}

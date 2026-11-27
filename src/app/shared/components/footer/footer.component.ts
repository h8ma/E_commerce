import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="text-light pt-5 pb-4 mt-auto" style="background-color: #0b1623;">
      <div class="container">
        <div class="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <!-- Brand Column -->
          <div class="col-lg-4 col-md-6">
            <a
              routerLink="/"
              class="d-inline-flex align-items-center gap-2 bg-white text-dark px-3 py-2 rounded-3 text-decoration-none mb-3 shadow-sm"
            >
              <i class="fa-solid fa-cart-shopping text-fc fs-5"></i>
              <span class="fw-extrabold fs-5">FreshCart</span>
            </a>

            <p class="small mb-4" style="color: #94a3b8; max-width: 320px; line-height: 1.65;">
              FreshCart is your one-stop destination for quality products. From fashion to electronics,
              we bring you the best brands at competitive prices with a seamless shopping experience.
            </p>

            <ul class="list-unstyled small d-flex flex-column gap-2 mb-4" style="color: #cbd5e1;">
              <li class="d-flex align-items-center gap-2">
                <i class="fa-solid fa-phone text-fc"></i>
                <span>+1 (800) 123-4567</span>
              </li>
              <li class="d-flex align-items-center gap-2">
                <i class="fa-regular fa-envelope text-fc"></i>
                <span>support@freshcart.com</span>
              </li>
              <li class="d-flex align-items-center gap-2">
                <i class="fa-solid fa-location-dot text-fc"></i>
                <span>123 Commerce Street, New York, NY 10001</span>
              </li>
            </ul>

            <div class="d-flex align-items-center gap-2">
              @for (icon of socialIcons; track icon.label) {
                <a
                  href="javascript:void(0)"
                  [attr.aria-label]="icon.label"
                  class="rounded-circle d-inline-flex align-items-center justify-content-center text-decoration-none"
                  style="width: 36px; height: 36px; background: rgba(255,255,255,0.08); color: #cbd5e1;"
                >
                  <i [class]="icon.cls"></i>
                </a>
              }
            </div>
          </div>

          <!-- Shop Column -->
          <div class="col-6 col-md-3 col-lg-2">
            <h6 class="fw-bold text-white mb-3">Shop</h6>
            <ul class="list-unstyled d-flex flex-column gap-2 small">
              <li><a routerLink="/products" class="footer-link">All Products</a></li>
              <li><a routerLink="/categories" class="footer-link">Categories</a></li>
              <li><a routerLink="/brands" class="footer-link">Brands</a></li>
              <li><a routerLink="/deals" class="footer-link">Today's Deals</a></li>
              <li><a routerLink="/products" [queryParams]="{ keyword: 'Electronics' }" class="footer-link">Electronics</a></li>
              <li><a routerLink="/products" [queryParams]="{ keyword: 'Fashion' }" class="footer-link">Fashion</a></li>
            </ul>
          </div>

          <!-- Account Column -->
          <div class="col-6 col-md-3 col-lg-2">
            <h6 class="fw-bold text-white mb-3">Account</h6>
            <ul class="list-unstyled d-flex flex-column gap-2 small">
              <li><a routerLink="/profile" class="footer-link">My Account</a></li>
              <li><a routerLink="/orders" class="footer-link">Order History</a></li>
              <li><a routerLink="/wishlist" class="footer-link">Wishlist</a></li>
              <li><a routerLink="/cart" class="footer-link">Shopping Cart</a></li>
              <li><a routerLink="/login" class="footer-link">Sign In</a></li>
              <li><a routerLink="/register" class="footer-link">Create Account</a></li>
            </ul>
          </div>

          <!-- Support Column -->
          <div class="col-6 col-md-3 col-lg-2">
            <h6 class="fw-bold text-white mb-3">Support</h6>
            <ul class="list-unstyled d-flex flex-column gap-2 small">
              <li><a routerLink="/contact" class="footer-link">Contact Us</a></li>
              <li><a routerLink="/help" class="footer-link">Help Center</a></li>
              <li><a routerLink="/shipping" class="footer-link">Shipping Info</a></li>
              <li><a routerLink="/returns" class="footer-link">Returns &amp; Refunds</a></li>
              <li><a routerLink="/track-order" class="footer-link">Track Order</a></li>
            </ul>
          </div>

          <!-- Legal Column -->
          <div class="col-6 col-md-3 col-lg-2">
            <h6 class="fw-bold text-white mb-3">Legal</h6>
            <ul class="list-unstyled d-flex flex-column gap-2 small">
              <li><a routerLink="/privacy" class="footer-link">Privacy Policy</a></li>
              <li><a routerLink="/terms" class="footer-link">Terms of Service</a></li>
              <li><a routerLink="/about" class="footer-link">About Us</a></li>
            </ul>
          </div>
        </div>

        <!-- Bottom copyright row -->
        <div
          class="d-flex flex-column flex-sm-row align-items-center justify-content-between pt-3 gap-2 small"
          style="color: #64748b;"
        >
          <span>© 2026 FreshCart. All rights reserved.</span>
          <div class="d-flex align-items-center gap-3">
            <span><i class="fa-regular fa-credit-card me-1"></i>Visa</span>
            <span><i class="fa-regular fa-credit-card me-1"></i>Mastercard</span>
            <span><i class="fa-brands fa-paypal me-1"></i>PayPal</span>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .footer-link {
      color: #94a3b8;
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .footer-link:hover {
      color: #10a34a;
    }
  `,
})
export class FooterComponent {
  readonly socialIcons = [
    { label: 'Facebook', cls: 'fa-brands fa-facebook-f' },
    { label: 'Twitter', cls: 'fa-brands fa-twitter' },
    { label: 'Instagram', cls: 'fa-brands fa-instagram' },
    { label: 'YouTube', cls: 'fa-brands fa-youtube' },
  ];
}

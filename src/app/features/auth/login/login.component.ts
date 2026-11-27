import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { WishlistService } from '../../../core/services/wishlist.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly wishlist = inject(WishlistService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly showPassword = signal(false);
  readonly submitting = signal(false);
  readonly serverError = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [true],
  });

  readonly trustBar = [
    { icon: 'fa-solid fa-truck', title: 'Free Shipping', sub: 'On orders over 500 EGP' },
    { icon: 'fa-solid fa-rotate-left', title: 'Easy Returns', sub: '14-day return policy' },
    { icon: 'fa-solid fa-shield-halved', title: 'Secure Payment', sub: '100% secure checkout' },
    { icon: 'fa-solid fa-headset', title: '24/7 Support', sub: 'Contact us anytime' },
  ];

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.serverError.set('');
    this.submitting.set(true);

    const { email, password, rememberMe } = this.form.getRawValue();
    this.auth.login({ email, password }, rememberMe).subscribe({
      next: () => {
        this.submitting.set(false);
        this.cart.loadCart().subscribe();
        this.wishlist.loadWishlist().subscribe();
        this.toast.success('Welcome Back!', 'Signed in to FreshCart successfully.');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
        void this.router.navigateByUrl(returnUrl);
      },
      error: (err: Error) => {
        this.submitting.set(false);
        this.serverError.set(err.message || 'Invalid email or password. Please try again.');
      },
    });
  }

  onSocialClick(provider: 'Google' | 'Facebook'): void {
    this.toast.info(`${provider} Sign-In`, `${provider} OAuth is a visual preview here. Please sign in with Email & Password.`);
  }
}

import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

const passwordMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const rePassword = group.get('rePassword')?.value;
  return password && rePassword && password !== rePassword ? { passwordMismatch: true } : null;
};

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="bg-fc-soft py-5 min-vh-100 d-flex align-items-center">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-8 col-lg-5">
            <div class="bg-white border rounded-4 p-4 p-sm-5 shadow-lg">
              <div class="text-center mb-4">
                <div
                  class="mx-auto mb-3 rounded-4 bg-fc text-white d-inline-flex align-items-center justify-content-center shadow-sm"
                  style="width: 56px; height: 56px;"
                >
                  <i class="fa-solid fa-cart-shopping fs-4"></i>
                </div>
                <h1 class="h4 fw-extrabold text-dark mb-1">Create Your Account</h1>
                <p class="text-muted small mb-0">Join FreshCart and start shopping today</p>
              </div>

              @if (serverError()) {
                <div class="alert alert-danger py-2 px-3 small rounded-3">{{ serverError() }}</div>
              }

              <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
                <div class="mb-3">
                  <label class="form-label small fw-semibold">Full Name</label>
                  <input
                    type="text"
                    formControlName="name"
                    class="form-control"
                    placeholder="John Doe"
                    [class.is-invalid]="form.controls.name.touched && form.controls.name.invalid"
                  />
                  @if (form.controls.name.touched && form.controls.name.invalid) {
                    <div class="invalid-feedback">Full name must be at least 3 characters.</div>
                  }
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-semibold">Email Address</label>
                  <input
                    type="email"
                    formControlName="email"
                    class="form-control"
                    placeholder="you@example.com"
                    [class.is-invalid]="form.controls.email.touched && form.controls.email.invalid"
                  />
                  @if (form.controls.email.touched && form.controls.email.invalid) {
                    <div class="invalid-feedback">Please enter a valid email address.</div>
                  }
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    formControlName="password"
                    class="form-control"
                    placeholder="••••••••"
                    [class.is-invalid]="form.controls.password.touched && form.controls.password.invalid"
                  />
                  @if (form.controls.password.touched && form.controls.password.invalid) {
                    <div class="invalid-feedback">
                      Password must be 8+ chars with uppercase, lowercase, number, and symbol (&#64;$!%*?&amp;).
                    </div>
                  }
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-semibold">Confirm Password</label>
                  <input
                    type="password"
                    formControlName="rePassword"
                    class="form-control"
                    placeholder="••••••••"
                    [class.is-invalid]="
                      form.controls.rePassword.touched &&
                      (form.controls.rePassword.invalid || form.hasError('passwordMismatch'))
                    "
                  />
                  @if (form.controls.rePassword.touched && form.hasError('passwordMismatch')) {
                    <div class="invalid-feedback">Passwords do not match.</div>
                  }
                </div>

                <div class="mb-4">
                  <label class="form-label small fw-semibold">Egyptian Phone Number</label>
                  <input
                    type="tel"
                    formControlName="phone"
                    class="form-control"
                    placeholder="01000000000"
                    [class.is-invalid]="form.controls.phone.touched && form.controls.phone.invalid"
                  />
                  @if (form.controls.phone.touched && form.controls.phone.invalid) {
                    <div class="invalid-feedback">Enter a valid Egyptian number (010, 011, 012, or 015 + 8 digits).</div>
                  }
                </div>

                <button type="submit" class="btn btn-fc w-100 py-2 rounded-3 fw-bold" [disabled]="submitting()">
                  {{ submitting() ? 'Creating Account...' : 'Create Account' }}
                </button>
              </form>

              <p class="text-center small text-secondary mt-4 mb-0">
                Already have an account?
                <a routerLink="/login" class="text-fc fw-bold text-decoration-none">Sign In</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly serverError = signal('');

  readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
        ],
      ],
      rePassword: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
    },
    { validators: passwordMatchValidator }
  );

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.serverError.set('');
    this.submitting.set(true);

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toast.success('Account Created!', 'Please sign in with your new account.');
        void this.router.navigate(['/login']);
      },
      error: (err: Error) => {
        this.submitting.set(false);
        this.serverError.set(err.message || 'Registration failed. Email may already be in use.');
      },
    });
  }
}

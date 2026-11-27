import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="bg-fc-soft py-5 min-vh-100 d-flex align-items-center">
      <div class="container">
        <div class="row justify-content-center">
          <div class="col-md-7 col-lg-5">
            <div class="bg-white border rounded-4 p-4 p-sm-5 shadow-lg">
              <div class="text-center mb-4">
                <div
                  class="mx-auto mb-3 rounded-circle bg-fc-soft text-fc d-inline-flex align-items-center justify-content-center"
                  style="width: 56px; height: 56px;"
                >
                  <i class="fa-solid fa-key fs-4"></i>
                </div>
                <h1 class="h4 fw-extrabold text-dark mb-1">Reset Password</h1>
                <p class="text-muted small">Step {{ step() }} of 3</p>
              </div>

              @if (errorMsg()) {
                <div class="alert alert-danger py-2 px-3 small rounded-3">{{ errorMsg() }}</div>
              }

              @if (step() === 1) {
                <form [formGroup]="emailForm" (ngSubmit)="sendResetEmail()" novalidate>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Registered Email</label>
                    <input type="email" class="form-control" formControlName="email" placeholder="you@example.com" />
                  </div>
                  <button type="submit" class="btn btn-fc w-100 py-2 rounded-3" [disabled]="loading()">
                    {{ loading() ? 'Sending...' : 'Send Reset Code' }}
                  </button>
                </form>
              } @else if (step() === 2) {
                <form [formGroup]="codeForm" (ngSubmit)="verifyCode()" novalidate>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Verification Code</label>
                    <input type="text" class="form-control text-center fw-bold" formControlName="resetCode" placeholder="Enter 6-digit code" />
                  </div>
                  <button type="submit" class="btn btn-fc w-100 py-2 rounded-3" [disabled]="loading()">
                    {{ loading() ? 'Verifying...' : 'Verify Code' }}
                  </button>
                </form>
              } @else {
                <form [formGroup]="resetForm" (ngSubmit)="submitNewPassword()" novalidate>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">New Password</label>
                    <input type="password" class="form-control" formControlName="newPassword" placeholder="Minimum 6 characters" />
                  </div>
                  <button type="submit" class="btn btn-fc w-100 py-2 rounded-3" [disabled]="loading()">
                    {{ loading() ? 'Updating...' : 'Update Password' }}
                  </button>
                </form>
              }

              <div class="text-center mt-4">
                <a routerLink="/login" class="small text-fc fw-semibold text-decoration-none">
                  <i class="fa-solid fa-arrow-left me-1"></i>Back to Sign In
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly step = signal<1 | 2 | 3>(1);
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  private savedEmail = '';

  readonly emailForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  readonly codeForm = this.fb.nonNullable.group({
    resetCode: ['', [Validators.required, Validators.minLength(4)]],
  });

  readonly resetForm = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
  });

  sendResetEmail(): void {
    if (this.emailForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    this.savedEmail = this.emailForm.getRawValue().email;

    this.auth.forgotPassword(this.savedEmail).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Code Sent', 'Check your email for the reset code.');
        this.step.set(2);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      },
    });
  }

  verifyCode(): void {
    if (this.codeForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    this.auth.verifyResetCode(this.codeForm.getRawValue().resetCode.trim()).subscribe({
      next: () => {
        this.loading.set(false);
        this.step.set(3);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      },
    });
  }

  submitNewPassword(): void {
    if (this.resetForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    this.auth.resetPassword(this.savedEmail, this.resetForm.getRawValue().newPassword).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Password Updated', 'You can now sign in with your new password.');
        void this.router.navigate(['/login']);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      },
    });
  }
}

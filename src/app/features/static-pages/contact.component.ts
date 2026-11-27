import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-light bg-opacity-50 py-5 min-vh-100">
      <div class="container" style="max-width: 960px;">
        <div class="text-center mb-5">
          <h1 class="fw-extrabold mb-2">Contact <span class="text-fc">FreshCart</span></h1>
          <p class="text-muted">Have a question about an order or product? Our 24/7 team is here to help.</p>
        </div>

        <div class="row g-4">
          <div class="col-md-5">
            <div class="bg-white border rounded-4 p-4 h-100 shadow-sm d-flex flex-column gap-4">
              <div class="d-flex align-items-start gap-3">
                <span class="rounded-3 bg-fc-soft text-fc p-3"><i class="fa-solid fa-phone"></i></span>
                <div>
                  <h6 class="fw-bold mb-1">Phone Support</h6>
                  <p class="text-muted small mb-0">+1 (800) 123-4567</p>
                </div>
              </div>
              <div class="d-flex align-items-start gap-3">
                <span class="rounded-3 bg-fc-soft text-fc p-3"><i class="fa-regular fa-envelope"></i></span>
                <div>
                  <h6 class="fw-bold mb-1">Email Us</h6>
                  <p class="text-muted small mb-0">support&#64;freshcart.com</p>
                </div>
              </div>
              <div class="d-flex align-items-start gap-3">
                <span class="rounded-3 bg-fc-soft text-fc p-3"><i class="fa-solid fa-location-dot"></i></span>
                <div>
                  <h6 class="fw-bold mb-1">Headquarters</h6>
                  <p class="text-muted small mb-0">123 Commerce Street, New York, NY 10001</p>
                </div>
              </div>
            </div>
          </div>

          <div class="col-md-7">
            <div class="bg-white border rounded-4 p-4 shadow-sm">
              <h5 class="fw-bold mb-3">Send us a Message</h5>
              <form [formGroup]="form" (ngSubmit)="onSubmit()">
                <div class="mb-3">
                  <label class="form-label small fw-semibold">Full Name</label>
                  <input type="text" class="form-control" formControlName="name" placeholder="Your name" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-semibold">Email</label>
                  <input type="email" class="form-control" formControlName="email" placeholder="you@example.com" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-semibold">Message</label>
                  <textarea rows="4" class="form-control" formControlName="message" placeholder="How can we help?"></textarea>
                </div>
                <button type="submit" class="btn btn-fc px-4 py-2 rounded-3 fw-bold">Send Message</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.warning('Incomplete Form', 'Please fill out all fields (message min 10 chars).');
      return;
    }
    this.form.reset();
    this.toast.success('Message Sent!', 'Our support team will get back to you shortly.');
  }
}

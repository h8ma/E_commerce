import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { UserAddress } from '../../core/models/ecommerce.models';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { UserService } from '../../core/services/user.service';

const matchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const p = group.get('password')?.value;
  const rp = group.get('rePassword')?.value;
  return p && rp && p !== rp ? { mismatch: true } : null;
};

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-light bg-opacity-50 py-5 min-vh-100">
      <div class="container" style="max-width: 840px;">
        <div class="bg-white border rounded-4 p-4 p-sm-5 shadow-sm">
          <h1 class="h3 fw-extrabold text-center mb-4">Account Settings</h1>

          <ul class="nav nav-tabs mb-4">
            <li class="nav-item">
              <button
                type="button"
                class="nav-link fw-semibold"
                [class.active]="activeTab() === 'info'"
                [class.text-fc]="activeTab() === 'info'"
                (click)="activeTab.set('info')"
              >
                Update Info
              </button>
            </li>
            <li class="nav-item">
              <button
                type="button"
                class="nav-link fw-semibold"
                [class.active]="activeTab() === 'security'"
                [class.text-fc]="activeTab() === 'security'"
                (click)="activeTab.set('security')"
              >
                Security &amp; Password
              </button>
            </li>
            <li class="nav-item">
              <button
                type="button"
                class="nav-link fw-semibold"
                [class.active]="activeTab() === 'addresses'"
                [class.text-fc]="activeTab() === 'addresses'"
                (click)="activeTab.set('addresses')"
              >
                Saved Addresses
              </button>
            </li>
          </ul>

          @if (activeTab() === 'info') {
            <form [formGroup]="infoForm" (ngSubmit)="saveInfo()" class="mx-auto" style="max-width: 480px;">
              <div class="mb-3">
                <label class="form-label small fw-semibold">Full Name</label>
                <input type="text" class="form-control" formControlName="name" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Email Address</label>
                <input type="email" class="form-control" formControlName="email" />
              </div>
              <div class="mb-4">
                <label class="form-label small fw-semibold">Phone Number</label>
                <input type="tel" class="form-control" formControlName="phone" />
              </div>
              <button type="submit" class="btn btn-fc w-100 py-2 rounded-3" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Update Information' }}
              </button>
            </form>
          }

          @if (activeTab() === 'security') {
            <form [formGroup]="passwordForm" (ngSubmit)="savePassword()" class="mx-auto" style="max-width: 480px;">
              <div class="mb-3">
                <label class="form-label small fw-semibold">Current Password</label>
                <input type="password" class="form-control" formControlName="currentPassword" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">New Password</label>
                <input type="password" class="form-control" formControlName="password" />
              </div>
              <div class="mb-4">
                <label class="form-label small fw-semibold">Confirm New Password</label>
                <input type="password" class="form-control" formControlName="rePassword" />
              </div>
              <button type="submit" class="btn btn-fc w-100 py-2 rounded-3" [disabled]="saving()">
                {{ saving() ? 'Updating...' : 'Change Password' }}
              </button>
            </form>
          }

          @if (activeTab() === 'addresses') {
            <div class="row g-4">
              <div class="col-md-6">
                <h6 class="fw-bold mb-3">Add New Address</h6>
                <form [formGroup]="addressForm" (ngSubmit)="addAddress()">
                  <div class="mb-2">
                    <input type="text" class="form-control form-control-sm" formControlName="name" placeholder="Label (e.g. Home, Work)" />
                  </div>
                  <div class="mb-2">
                    <input type="text" class="form-control form-control-sm" formControlName="city" placeholder="City" />
                  </div>
                  <div class="mb-2">
                    <input type="tel" class="form-control form-control-sm" formControlName="phone" placeholder="010xxxxxxxx" />
                  </div>
                  <div class="mb-3">
                    <textarea rows="2" class="form-control form-control-sm" formControlName="details" placeholder="Street & building details"></textarea>
                  </div>
                  <button type="submit" class="btn btn-fc btn-sm w-100 rounded-3">Save Address</button>
                </form>
              </div>

              <div class="col-md-6">
                <h6 class="fw-bold mb-3">Your Addresses</h6>
                @if (addresses().length === 0) {
                  <p class="text-muted small">No saved addresses yet.</p>
                } @else {
                  <div class="d-flex flex-column gap-2">
                    @for (addr of addresses(); track addr._id ?? addr.name) {
                      <div class="border rounded-3 p-3 d-flex justify-content-between align-items-start small">
                        <div>
                          <div class="fw-bold">{{ addr.name }} — {{ addr.city }}</div>
                          <div class="text-muted">{{ addr.details }}</div>
                          <div class="text-muted">{{ addr.phone }}</div>
                        </div>
                        @if (addr._id) {
                          <button type="button" class="btn btn-sm btn-outline-danger" (click)="deleteAddress(addr._id!)">
                            <i class="fa-solid fa-trash-can"></i>
                          </button>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal<'info' | 'security' | 'addresses'>('info');
  readonly saving = signal(false);
  readonly addresses = signal<UserAddress[]>([]);

  readonly infoForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
  });

  readonly passwordForm = this.fb.nonNullable.group(
    {
      currentPassword: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rePassword: ['', Validators.required],
    },
    { validators: matchValidator }
  );

  readonly addressForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    city: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
    details: ['', Validators.required],
  });

  ngOnInit(): void {
    const cached = this.auth.currentUser();
    if (cached) {
      this.infoForm.patchValue({ name: cached.name, email: cached.email });
    }

    this.userService.getLoggedInUser().subscribe({
      next: (u) => {
        this.infoForm.patchValue({ name: u.name, email: u.email, phone: u.phone ?? '' });
      },
    });

    this.userService.getAddresses().subscribe({
      next: (list) => this.addresses.set(list),
    });
  }

  saveInfo(): void {
    if (this.infoForm.invalid) return;
    this.saving.set(true);
    const values = this.infoForm.getRawValue();
    this.userService.updateUserData(values).subscribe({
      next: () => {
        this.saving.set(false);
        this.auth.updateStoredUser({ name: values.name, email: values.email });
        this.toast.success('Updated', 'Your profile information was updated.');
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.toast.error('Update Failed', err.message);
      },
    });
  }

  savePassword(): void {
    if (this.passwordForm.invalid) return;
    this.saving.set(true);
    this.userService.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.passwordForm.reset();
        this.toast.success('Password Changed', 'Your password was updated successfully.');
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.toast.error('Failed', err.message);
      },
    });
  }

  addAddress(): void {
    if (this.addressForm.invalid) return;
    this.userService.addAddress(this.addressForm.getRawValue()).subscribe({
      next: (res) => {
        this.addresses.set(res.data ?? []);
        this.addressForm.reset();
        this.toast.success('Saved', 'Address added to your profile.');
      },
      error: (err: Error) => this.toast.error('Error', err.message),
    });
  }

  deleteAddress(id: string): void {
    this.userService.removeAddress(id).subscribe({
      next: (res) => {
        this.addresses.set(res.data ?? []);
        this.toast.info('Removed', 'Address deleted.');
      },
      error: (err: Error) => this.toast.error('Error', err.message),
    });
  }
}

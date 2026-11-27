import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { Observable, tap } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { AuthResponse, AuthUser, LoginPayload, RegisterPayload } from '../models/ecommerce.models';

interface DecodedJwt {
  id?: string;
  name?: string;
  role?: string;
  exp?: number;
}

const TOKEN_KEY = 'freshcart_token';
const USER_KEY = 'freshcart_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  readonly currentUser = signal<AuthUser | null>(this.readStoredUser());
  readonly isAuthenticated = computed(() => Boolean(this.tokenSignal()));

  getToken(): string | null {
    return this.tokenSignal();
  }

  getUserId(): string | null {
    const user = this.currentUser();
    if (user?.id) return user.id;

    const token = this.tokenSignal();
    if (!token) return null;

    try {
      const decoded = jwtDecode<DecodedJwt>(token);
      return decoded.id ?? null;
    } catch {
      return null;
    }
  }

  login(payload: LoginPayload, rememberMe = true): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_CONFIG.baseUrlV1}/auth/signin`, payload)
      .pipe(tap((res) => this.persistSession(res, rememberMe)));
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_CONFIG.baseUrlV1}/auth/signup`, payload);
  }

  forgotPassword(email: string): Observable<{ statusMsg: string; message: string }> {
    return this.http.post<{ statusMsg: string; message: string }>(
      `${API_CONFIG.baseUrlV1}/auth/forgotPasswords`,
      { email }
    );
  }

  verifyResetCode(resetCode: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(
      `${API_CONFIG.baseUrlV1}/auth/verifyResetCode`,
      { resetCode }
    );
  }

  resetPassword(email: string, newPassword: string): Observable<{ token: string }> {
    return this.http.put<{ token: string }>(
      `${API_CONFIG.baseUrlV1}/auth/resetPassword`,
      { email, newPassword }
    );
  }

  updateStoredUser(partial: Partial<AuthUser>): void {
    const existing = this.currentUser();
    if (!existing) return;
    const updated = { ...existing, ...partial };
    this.currentUser.set(updated);
    const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
    storage.setItem(USER_KEY, JSON.stringify(updated));
  }

  logout(redirectToLogin = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.currentUser.set(null);

    if (redirectToLogin) {
      void this.router.navigate(['/login']);
    }
  }

  private persistSession(res: AuthResponse, rememberMe: boolean): void {
    if (!res.token) return;

    let decodedId = '';
    try {
      const decoded = jwtDecode<DecodedJwt>(res.token);
      decodedId = decoded.id ?? '';
    } catch {
      decodedId = '';
    }

    const user: AuthUser = {
      id: decodedId,
      name: res.user?.name ?? 'FreshCart Customer',
      email: res.user?.email ?? '',
      role: res.user?.role,
    };

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, res.token);
    storage.setItem(USER_KEY, JSON.stringify(user));

    this.tokenSignal.set(res.token);
    this.currentUser.set(user);
  }

  private readStoredToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
    if (!token) return null;

    try {
      const decoded = jwtDecode<DecodedJwt>(token);
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
        return null;
      }
      return token;
    } catch {
      return null;
    }
  }

  private readStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}

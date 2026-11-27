import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { ApiListResponse, LoggedInUser, UserAddress } from '../models/ecommerce.models';

export interface UpdateUserPayload {
  name: string;
  email: string;
  phone: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  password: string;
  rePassword: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  getLoggedInUser(): Observable<LoggedInUser> {
    return this.http
      .get<{ data: LoggedInUser }>(`${API_CONFIG.baseUrlV1}/users/getMe`)
      .pipe(map((res) => res.data));
  }

  updateUserData(payload: UpdateUserPayload): Observable<{ message?: string; user?: LoggedInUser }> {
    return this.http.put<{ message?: string; user?: LoggedInUser }>(
      `${API_CONFIG.baseUrlV1}/users/updateMe`,
      payload
    );
  }

  changePassword(payload: ChangePasswordPayload): Observable<{ message?: string; token?: string }> {
    return this.http.put<{ message?: string; token?: string }>(
      `${API_CONFIG.baseUrlV1}/users/changeMyPassword`,
      payload
    );
  }

  getAddresses(): Observable<UserAddress[]> {
    return this.http
      .get<ApiListResponse<UserAddress>>(`${API_CONFIG.baseUrlV1}/addresses`)
      .pipe(map((res) => res.data ?? []));
  }

  addAddress(address: UserAddress): Observable<ApiListResponse<UserAddress>> {
    return this.http.post<ApiListResponse<UserAddress>>(`${API_CONFIG.baseUrlV1}/addresses`, address);
  }

  removeAddress(addressId: string): Observable<ApiListResponse<UserAddress>> {
    return this.http.delete<ApiListResponse<UserAddress>>(
      `${API_CONFIG.baseUrlV1}/addresses/${addressId}`
    );
  }
}

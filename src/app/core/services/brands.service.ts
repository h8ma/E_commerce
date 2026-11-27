import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { ApiItemResponse, ApiListResponse, Brand, Product } from '../models/ecommerce.models';

@Injectable({ providedIn: 'root' })
export class BrandsService {
  private readonly http = inject(HttpClient);

  getBrands(limit = 50): Observable<ApiListResponse<Brand>> {
    return this.http.get<ApiListResponse<Brand>>(`${API_CONFIG.baseUrlV1}/brands?limit=${limit}`);
  }

  getBrandById(id: string): Observable<ApiItemResponse<Brand>> {
    return this.http.get<ApiItemResponse<Brand>>(`${API_CONFIG.baseUrlV1}/brands/${id}`);
  }

  getProductsByBrand(brandId: string): Observable<ApiListResponse<Product>> {
    return this.http.get<ApiListResponse<Product>>(`${API_CONFIG.baseUrlV1}/products?brand=${brandId}`);
  }
}

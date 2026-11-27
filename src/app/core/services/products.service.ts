import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { ApiItemResponse, ApiListResponse, Product } from '../models/ecommerce.models';

export interface ProductQuery {
  page?: number;
  limit?: number;
  sort?: string;
  category?: string;
  brand?: string;
  keyword?: string;
  priceGte?: number;
  priceLte?: number;
}

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly http = inject(HttpClient);

  getProducts(query: ProductQuery = {}): Observable<ApiListResponse<Product>> {
    let params = new HttpParams();

    if (query.page) params = params.set('page', String(query.page));
    if (query.limit) params = params.set('limit', String(query.limit));
    if (query.sort) params = params.set('sort', query.sort);
    if (query.category) params = params.set('category[in]', query.category);
    if (query.brand) params = params.set('brand', query.brand);
    if (query.keyword?.trim()) params = params.set('keyword', query.keyword.trim());
    if (query.priceGte != null && query.priceGte > 0) params = params.set('price[gte]', String(query.priceGte));
    if (query.priceLte != null && query.priceLte > 0) params = params.set('price[lte]', String(query.priceLte));

    return this.http.get<ApiListResponse<Product>>(`${API_CONFIG.baseUrlV1}/products`, { params });
  }

  getProductById(id: string): Observable<ApiItemResponse<Product>> {
    return this.http.get<ApiItemResponse<Product>>(`${API_CONFIG.baseUrlV1}/products/${id}`);
  }
}

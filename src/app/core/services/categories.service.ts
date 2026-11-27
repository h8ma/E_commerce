import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { ApiItemResponse, ApiListResponse, Category, SubCategory } from '../models/ecommerce.models';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private readonly http = inject(HttpClient);

  getCategories(): Observable<ApiListResponse<Category>> {
    return this.http.get<ApiListResponse<Category>>(`${API_CONFIG.baseUrlV1}/categories`);
  }

  getCategoryById(id: string): Observable<ApiItemResponse<Category>> {
    return this.http.get<ApiItemResponse<Category>>(`${API_CONFIG.baseUrlV1}/categories/${id}`);
  }

  getSubCategories(categoryId: string): Observable<ApiListResponse<SubCategory>> {
    return this.http.get<ApiListResponse<SubCategory>>(
      `${API_CONFIG.baseUrlV1}/categories/${categoryId}/subcategories`
    );
  }
}

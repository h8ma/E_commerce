import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="bg-light bg-opacity-40 py-5 min-vh-100 d-flex align-items-center justify-content-center">
      <div class="container text-center py-4" style="max-width: 620px;">
        <!-- Cart + 404 badge matching screenshot -->
        <div class="position-relative d-inline-block mb-3">
          <div
            class="bg-white border rounded-4 shadow-sm d-flex align-items-center justify-content-center"
            style="width: 140px; height: 110px;"
          >
            <i class="fa-solid fa-cart-shopping text-fc opacity-50" style="font-size: 2.75rem;"></i>
          </div>
          <span
            class="position-absolute top-0 start-100 translate-middle badge rounded-circle bg-fc border border-4 border-white shadow d-flex align-items-center justify-content-center fw-extrabold"
            style="width: 56px; height: 56px; font-size: 1rem;"
          >
            404
          </span>
        </div>

        <!-- Subtle dots/smile matching screenshot -->
        <div class="d-flex justify-content-center align-items-center gap-2 mb-4">
          <span class="rounded-circle bg-fc opacity-75" style="width: 7px; height: 7px;"></span>
          <span class="border-bottom border-2 border-success rounded-pill" style="width: 22px; height: 10px;"></span>
          <span class="rounded-circle bg-fc opacity-75" style="width: 7px; height: 7px;"></span>
        </div>

        <h1 class="display-5 fw-extrabold text-dark mb-2">Oops! Nothing Here</h1>
        <p class="text-muted mb-4 mx-auto" style="max-width: 440px;">
          Looks like this page went out of stock! Don't worry, there's plenty more fresh content to explore.
        </p>

        <div class="d-flex flex-wrap justify-content-center gap-3 mb-5">
          <a routerLink="/" class="btn btn-fc btn-lg rounded-3 px-4 shadow-sm fw-bold">
            <i class="fa-solid fa-house me-2"></i>Go to Homepage
          </a>
          <button
            type="button"
            class="btn btn-outline-secondary bg-white text-dark btn-lg rounded-3 px-4 shadow-sm fw-bold"
            (click)="goBack()"
          >
            <i class="fa-solid fa-arrow-left me-2"></i>Go Back
          </button>
        </div>

        <!-- Popular Destinations box matching screenshot -->
        <div class="bg-white border rounded-4 p-4 shadow-sm">
          <div class="text-muted fw-bold text-uppercase mb-3" style="font-size: 0.72rem; letter-spacing: 0.08em;">
            Popular Destinations
          </div>
          <div class="d-flex flex-wrap justify-content-center gap-2">
            <a routerLink="/products" class="btn btn-sm bg-fc-soft text-fc fw-semibold rounded-3 px-3 py-2">
              All Products
            </a>
            <a routerLink="/categories" class="btn btn-sm btn-light text-dark fw-semibold rounded-3 px-3 py-2">
              Categories
            </a>
            <a routerLink="/deals" class="btn btn-sm btn-light text-dark fw-semibold rounded-3 px-3 py-2">
              Today's Deals
            </a>
            <a routerLink="/contact" class="btn btn-sm btn-light text-dark fw-semibold rounded-3 px-3 py-2">
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class NotFoundComponent {
  private readonly location = inject(Location);

  goBack(): void {
    this.location.back();
  }
}

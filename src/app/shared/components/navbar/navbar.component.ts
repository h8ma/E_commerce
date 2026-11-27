import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Category } from '../../../core/models/ecommerce.models';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { CategoriesService } from '../../../core/services/categories.service';
import { WishlistService } from '../../../core/services/wishlist.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);
  readonly categoriesOpen = signal(false);
  readonly accountOpen = signal(false);
  readonly mobileOpen = signal(false);
  readonly mobileCategoriesOpen = signal(false);
  searchKeyword = '';

  ngOnInit(): void {
    this.categoriesService.getCategories().subscribe({
      next: (res) => this.categories.set(res.data ?? []),
      error: () => this.categories.set([]),
    });

    if (this.auth.isAuthenticated()) {
      this.cart.loadCart().subscribe();
      this.wishlist.loadWishlist().subscribe();
    }
  }

  onSearchSubmit(): void {
    const keyword = this.searchKeyword.trim();
    this.mobileOpen.set(false);
    if (keyword) {
      void this.router.navigate(['/products'], { queryParams: { keyword } });
    } else {
      void this.router.navigate(['/products']);
    }
  }

  closeMenus(): void {
    this.categoriesOpen.set(false);
    this.accountOpen.set(false);
    this.mobileOpen.set(false);
  }

  logout(): void {
    this.closeMenus();
    this.cart.resetLocalState();
    this.wishlist.resetLocalState();
    this.auth.logout(true);
  }
}

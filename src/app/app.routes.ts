import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'FreshCart — Fresh Groceries & Everyday Essentials',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'products',
    title: 'Shop All Products | FreshCart',
    loadComponent: () =>
      import('./features/products/product-list/product-list.component').then((m) => m.ProductListComponent),
  },
  {
    path: 'products/:id',
    title: 'Product Details | FreshCart',
    loadComponent: () =>
      import('./features/products/product-detail/product-detail.component').then((m) => m.ProductDetailComponent),
  },
  {
    path: 'categories',
    title: 'Categories | FreshCart',
    loadComponent: () => import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
  },
  {
    path: 'categories/:id',
    title: 'Category Collection | FreshCart',
    loadComponent: () => import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
  },
  {
    path: 'brands',
    title: 'Brands | FreshCart',
    loadComponent: () => import('./features/brands/brands.component').then((m) => m.BrandsComponent),
  },
  {
    path: 'deals',
    title: "Today's Deals | FreshCart",
    loadComponent: () => import('./features/static-pages/deals.component').then((m) => m.DealsComponent),
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    title: 'Shopping Cart | FreshCart',
    loadComponent: () => import('./features/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'wishlist',
    canActivate: [authGuard],
    title: 'My Wishlist | FreshCart',
    loadComponent: () => import('./features/wishlist/wishlist.component').then((m) => m.WishlistComponent),
  },
  {
    path: 'checkout/cash/:cartId',
    canActivate: [authGuard],
    data: { mode: 'cash' },
    title: 'Cash on Delivery Checkout | FreshCart',
    loadComponent: () => import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  {
    path: 'checkout/card/:cartId',
    canActivate: [authGuard],
    data: { mode: 'card' },
    title: 'Card Checkout | FreshCart',
    loadComponent: () => import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  {
    path: 'checkout/success',
    canActivate: [authGuard],
    title: 'Order Confirmed | FreshCart',
    loadComponent: () => import('./features/checkout/order-success.component').then((m) => m.OrderSuccessComponent),
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    title: 'My Orders | FreshCart',
    loadComponent: () => import('./features/orders/orders.component').then((m) => m.OrdersComponent),
  },
  {
    path: 'allorders',
    redirectTo: 'orders',
    pathMatch: 'full',
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    title: 'My Profile | FreshCart',
    loadComponent: () => import('./features/profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Sign In | FreshCart',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    title: 'Create Account | FreshCart',
    loadComponent: () => import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    title: 'Reset Password | FreshCart',
    loadComponent: () =>
      import('./features/auth/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'contact',
    title: 'Contact Us | FreshCart',
    loadComponent: () => import('./features/static-pages/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'about',
    data: { pageKey: 'about' },
    title: 'About Us | FreshCart',
    loadComponent: () => import('./features/static-pages/info-page.component').then((m) => m.InfoPageComponent),
  },
  {
    path: 'help',
    data: { pageKey: 'help' },
    title: 'Help Center | FreshCart',
    loadComponent: () => import('./features/static-pages/info-page.component').then((m) => m.InfoPageComponent),
  },
  {
    path: 'shipping',
    data: { pageKey: 'shipping' },
    title: 'Shipping Info | FreshCart',
    loadComponent: () => import('./features/static-pages/info-page.component').then((m) => m.InfoPageComponent),
  },
  {
    path: 'returns',
    data: { pageKey: 'returns' },
    title: 'Returns & Refunds | FreshCart',
    loadComponent: () => import('./features/static-pages/info-page.component').then((m) => m.InfoPageComponent),
  },
  {
    path: 'track-order',
    data: { pageKey: 'track-order' },
    title: 'Track Order | FreshCart',
    loadComponent: () => import('./features/static-pages/info-page.component').then((m) => m.InfoPageComponent),
  },
  {
    path: 'privacy',
    data: { pageKey: 'privacy' },
    title: 'Privacy Policy | FreshCart',
    loadComponent: () => import('./features/static-pages/info-page.component').then((m) => m.InfoPageComponent),
  },
  {
    path: 'terms',
    data: { pageKey: 'terms' },
    title: 'Terms of Service | FreshCart',
    loadComponent: () => import('./features/static-pages/info-page.component').then((m) => m.InfoPageComponent),
  },
  {
    path: '**',
    title: 'Page Not Found | FreshCart',
    loadComponent: () => import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];

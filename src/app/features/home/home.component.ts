import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import Swiper from 'swiper';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Category, Product } from '../../core/models/ecommerce.models';
import { CategoriesService } from '../../core/services/categories.service';
import { ProductsService } from '../../core/services/products.service';
import { ToastService } from '../../core/services/toast.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

interface HeroSlide {
  title: string;
  subtitle: string;
  primaryText: string;
  primaryLink: string;
  secondaryText: string;
  secondaryLink: string;
  imageUrl: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly categoriesService = inject(CategoriesService);
  private readonly productsService = inject(ProductsService);
  private readonly toast = inject(ToastService);

  @ViewChild('heroSwiper') heroSwiperEl?: ElementRef<HTMLElement>;
  private swiperInstance?: Swiper;

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly loading = signal<boolean>(true);
  newsletterEmail = '';

  readonly heroSlides: HeroSlide[] = [
    {
      title: 'Fresh Products Delivered to your Door',
      subtitle: 'Get 20% off your first order',
      primaryText: 'Shop Now',
      primaryLink: '/products',
      secondaryText: 'View Deals',
      secondaryLink: '/deals',
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80',
    },
    {
      title: 'Premium Quality Guaranteed',
      subtitle: 'Fresh from farm to your table',
      primaryText: 'Shop Now',
      primaryLink: '/products',
      secondaryText: 'Learn More',
      secondaryLink: '/about',
      imageUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1600&q=80',
    },
    {
      title: 'Fast & Free Delivery',
      subtitle: 'Same day delivery available',
      primaryText: 'Order Now',
      primaryLink: '/products',
      secondaryText: 'Delivery Info',
      secondaryLink: '/shipping',
      imageUrl: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1600&q=80',
    },
  ];

  readonly features = [
    {
      icon: 'fa-solid fa-truck',
      title: 'Free Shipping',
      subtitle: 'On orders over 500 EGP',
      bg: '#eff6ff',
      color: '#2563eb',
    },
    {
      icon: 'fa-solid fa-shield-halved',
      title: 'Secure Payment',
      subtitle: '100% secure transactions',
      bg: '#ecfdf5',
      color: '#10a34a',
    },
    {
      icon: 'fa-solid fa-rotate-left',
      title: 'Easy Returns',
      subtitle: '14-day return policy',
      bg: '#fff7ed',
      color: '#ea580c',
    },
    {
      icon: 'fa-solid fa-headset',
      title: '24/7 Support',
      subtitle: 'Dedicated support team',
      bg: '#faf5ff',
      color: '#9333ea',
    },
  ];

  ngOnInit(): void {
    this.loading.set(true);
    forkJoin({
      categories: this.categoriesService.getCategories(),
      products: this.productsService.getProducts({ limit: 35 }),
    }).subscribe({
      next: ({ categories, products }) => {
        this.categories.set(categories.data ?? []);
        this.products.set(products.data ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load catalog', 'Please refresh to try again.');
      },
    });
  }

  ngAfterViewInit(): void {
    if (this.heroSwiperEl?.nativeElement) {
      this.swiperInstance = new Swiper(this.heroSwiperEl.nativeElement, {
        modules: [Navigation, Pagination, Autoplay],
        loop: true,
        autoplay: { delay: 4500, disableOnInteraction: false },
        navigation: {
          nextEl: '.hero-next',
          prevEl: '.hero-prev',
        },
        pagination: {
          el: '.hero-pagination',
          clickable: true,
        },
      });
    }
  }

  ngOnDestroy(): void {
    this.swiperInstance?.destroy(true, true);
  }

  onSubscribe(): void {
    const email = this.newsletterEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.toast.warning('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    this.toast.success('Subscribed!', `Welcome to FreshCart updates (${email}).`);
    this.newsletterEmail = '';
  }
}

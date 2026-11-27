import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface InfoContent {
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
}

const INFO_MAP: Record<string, InfoContent> = {
  about: {
    title: 'About FreshCart',
    subtitle: 'Delivering quality groceries, fashion, electronics, and everyday essentials since 2026.',
    sections: [
      {
        heading: 'Our Mission',
        body: 'We connect shoppers with trusted brands and fresh everyday essentials at transparent prices with fast doorstep delivery.',
      },
      {
        heading: 'Quality Guarantee',
        body: 'Every item listed on FreshCart goes through strict supplier verification and a 14-day easy return policy.',
      },
    ],
  },
  help: {
    title: 'Help Center & FAQs',
    subtitle: '24/7 answers to common questions about ordering, shipping, and returns.',
    sections: [
      {
        heading: 'How do I track my order?',
        body: 'Sign in and visit My Orders from your Account menu to view real-time payment and delivery status.',
      },
      {
        heading: 'Which payment methods are accepted?',
        body: 'We support Cash on Delivery as well as secure online card payments via Stripe.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Information',
    subtitle: 'Fast and reliable delivery across Egypt.',
    sections: [
      {
        heading: 'Free Shipping Threshold',
        body: 'Enjoy free standard delivery on qualifying orders over 500 EGP.',
      },
      {
        heading: 'Delivery Timeframes',
        body: 'Same-day and next-day delivery slots are available across Cairo and major governorates.',
      },
    ],
  },
  returns: {
    title: 'Returns & Refunds',
    subtitle: 'Hassle-free 14-day return policy.',
    sections: [
      {
        heading: 'Return Eligibility',
        body: 'Unused items in original packaging can be returned within 14 days of delivery for a full refund.',
      },
    ],
  },
  'track-order': {
    title: 'Track Your Order',
    subtitle: 'Check order progress in seconds.',
    sections: [
      {
        heading: 'Order History',
        body: 'Signed-in customers can view every placed order, payment method, and item breakdown in My Orders.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How FreshCart protects your account and personal information.',
    sections: [
      {
        heading: 'Data Security',
        body: 'Your session tokens and checkout details are transmitted over encrypted HTTPS connections and never sold to third parties.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Guidelines for using the FreshCart storefront.',
    sections: [
      {
        heading: 'Purchases & Pricing',
        body: 'All prices are displayed in Egyptian Pounds (EGP) and include applicable promotions shown at checkout.',
      },
    ],
  },
};

@Component({
  selector: 'app-info-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="bg-light bg-opacity-50 py-5 min-vh-100">
      <div class="container" style="max-width: 820px;">
        <div class="bg-white border rounded-4 p-4 p-md-5 shadow-sm">
          <span class="badge bg-fc-soft text-fc rounded-pill px-3 py-2 mb-3 fw-semibold">FreshCart Info</span>
          <h1 class="fw-extrabold mb-2">{{ content().title }}</h1>
          <p class="text-muted mb-4">{{ content().subtitle }}</p>

          <div class="d-flex flex-column gap-4 mb-4">
            @for (sec of content().sections; track sec.heading) {
              <div class="border-start border-4 border-success ps-3">
                <h5 class="fw-bold mb-1">{{ sec.heading }}</h5>
                <p class="text-secondary mb-0">{{ sec.body }}</p>
              </div>
            }
          </div>

          <div class="d-flex flex-wrap gap-2 pt-2 border-top">
            <a routerLink="/products" class="btn btn-fc rounded-pill px-4">Shop Products</a>
            <a routerLink="/orders" class="btn btn-outline-secondary rounded-pill px-4">My Orders</a>
            <a routerLink="/contact" class="btn btn-outline-secondary rounded-pill px-4">Contact Support</a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class InfoPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly content = signal<InfoContent>(INFO_MAP['about']);

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const key = (data['pageKey'] as string) ?? 'about';
      this.content.set(INFO_MAP[key] ?? INFO_MAP['about']);
    });
  }
}

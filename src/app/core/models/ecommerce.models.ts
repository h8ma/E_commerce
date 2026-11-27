export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  sold?: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  category: Category;
  subcategory?: SubCategory[];
  brand: Brand;
  ratingsAverage: number;
  ratingsQuantity: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface ApiListResponse<T> {
  results?: number;
  metadata?: PaginationMetadata;
  data: T[];
}

export interface ApiItemResponse<T> {
  data: T;
}

export interface CartProductEntry {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId: string;
  data: {
    _id: string;
    cartOwner: string;
    products: CartProductEntry[];
    totalCartPrice: number;
  };
}

export interface WishlistMutationResponse {
  status: string;
  message: string;
  data: string[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface AuthResponse {
  message: string;
  user: {
    name: string;
    email: string;
    role?: string;
  };
  token: string;
}

export interface LoggedInUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface OrderCartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Order {
  _id: string;
  id?: number;
  shippingAddress?: ShippingAddress;
  taxPrice?: number;
  shippingPrice?: number;
  totalOrderPrice: number;
  paymentMethodType: 'cash' | 'card' | string;
  isPaid: boolean;
  isDelivered: boolean;
  paidAt?: string;
  createdAt?: string;
  cartItems: OrderCartItem[];
}

export interface UserAddress {
  _id?: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface CartItem {
  productId: number;
  variantId: number;
  name: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  discounted: number;
  tax: number;
  shipping: number;
  total: number;
}

export interface ProductSummary {
  id: number;
  name: string;
  category: string;
  basePrice: number;
  imageUrl?: string;
  imageKey?: string;
}

export interface ProductPage {
  items: ProductSummary[];
  totalElements: number;
  totalPages: number;
}

export interface ProductVariant {
  id: number;
  size: string;
  color: string;
  price: number;
  stock: number;
  sku?: string;
  active?: boolean;
}

export interface ProductReview {
  authorName: string;
  stars: number;
  comment: string;
  createdAt?: string;
}

export interface ProductDetail {
  id: number;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  imageUrl?: string;
  imageKey?: string;
  averageRating: number;
  reviewCount: number;
  canReview: boolean;
  variants: ProductVariant[];
  reviews: ProductReview[];
}

export interface OrderSummary {
  id: number;
  status: string;
  total: number;
  itemCount: number;
  orderDate: string;
  paymentStatus: string;
  expectedDeliveryDate?: string;
}

export interface TrackingStep {
  label: string;
  completed: boolean;
  active: boolean;
}

export interface OrderItem {
  productName: string;
  size: string;
  color: string;
  quantity: number;
  lineTotal: number;
}

export interface OrderDetail {
  id: number;
  status: string;
  orderDate: string;
  paymentStatus: string;
  paymentMethod: string;
  shippingAddress: string;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  returnReason?: string;
  subtotal: number;
  discount: number;
  promoCode?: string;
  tax: number;
  shipping: number;
  total: number;
  canCancel: boolean;
  canReturn: boolean;
  cancelMessage: string;
  returnMessage: string;
  trackingSteps: TrackingStep[];
  items: OrderItem[];
}

export interface CheckoutResponse {
  orderId: number;
  total: number;
  discount: number;
  shippingAddress: string;
  paymentPending?: boolean;
  paymentSessionId?: string;
}

export interface UserProfile {
  email: string;
  role: string;
  address?: string;
}

export interface PromoValidation {
  valid: boolean;
  code?: string;
  discountAmount?: number;
  message?: string;
}

export interface AdminOrder {
  id: number;
  status: string;
  customerEmail: string;
  total: number;
  itemCount: number;
  orderDate?: string;
  actualDeliveryDate?: string;
  returnReason?: string;
}

export interface AdminProduct {
  id: number;
  name: string;
  category: string;
  description?: string;
  imageUrl?: string;
  basePrice: number;
  active: boolean;
}

export interface AdminPromo {
  id: number;
  code: string;
  discountType: string;
  discountValue: number;
  minSubtotal: number;
  maxUses?: number;
  usedCount: number;
  active: boolean;
  validFrom?: string;
  validUntil?: string;
}

export interface LoginResponse {
  accessToken: string;
}

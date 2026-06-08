import { DatePipe } from '@angular/common';
import { Component, effect, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models';
import { ToastService } from '../../core/services/toast.service';
import { ProductDetail, ProductVariant } from '../../core/models';
import { colorCss, formatPrice } from '../../core/utils';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink, FormsModule, NavbarComponent, DatePipe],
  templateUrl: './product-details.component.html'
})
export class ProductDetailsComponent {
  readonly id = input.required<string>();

  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  product: ProductDetail | null = null;
  loading = true;
  error = '';
  selectedSize: string | null = null;
  selectedColor: string | null = null;
  selectedVariant: ProductVariant | null = null;
  selectedReviewStars = 5;
  reviewComment = '';

  readonly formatPrice = formatPrice;
  readonly colorCss = colorCss;

  constructor() {
    effect(() => {
      if (this.id()) {
        void this.loadProduct();
      }
    });
  }

  get sizes(): string[] {
    return [...new Set((this.product?.variants ?? []).map((v) => v.size))];
  }

  get colors(): string[] {
    return [...new Set((this.product?.variants ?? []).map((v) => v.color))];
  }

  get loggedIn(): boolean {
    return this.auth.loggedIn();
  }

  get starsDisplay(): string {
    if (!this.product) return '';
    const rounded = Math.round(this.product.averageRating);
    return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
  }

  get stockMsg(): string {
    if (!this.selectedVariant) return 'Select size and color';
    if (this.selectedVariant.stock <= 0) return 'Out of stock';
    if (this.selectedVariant.stock <= 3) return `Only ${this.selectedVariant.stock} left in stock`;
    return 'In stock';
  }

  get stockLow(): boolean {
    return !!this.selectedVariant && this.selectedVariant.stock <= 3;
  }

  get actionsDisabled(): boolean {
    return !this.selectedVariant || this.selectedVariant.stock <= 0;
  }

  async loadProduct(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      this.product = await this.api.fetch<ProductDetail>(`/api/products/${this.id()}`);
      this.selectedSize = this.sizes[0] ?? null;
      this.selectedColor = this.colors[0] ?? null;
      this.updateVariant();
      this.loading = false;
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Failed to load product';
      this.loading = false;
    }
  }

  selectSize(size: string): void {
    this.selectedSize = size;
    this.updateVariant();
  }

  selectColor(color: string): void {
    this.selectedColor = color;
    this.updateVariant();
  }

  updateVariant(): void {
    if (!this.product) return;
    this.selectedVariant =
      this.product.variants.find((v) => v.size === this.selectedSize && v.color === this.selectedColor) ?? null;
  }

  setReviewStars(stars: number): void {
    this.selectedReviewStars = stars;
  }

  async submitReview(): Promise<void> {
    if (!this.product?.canReview) return;
    try {
      await this.api.fetch(`/api/products/${this.id()}/reviews`, {
        method: 'POST',
        body: { stars: this.selectedReviewStars, comment: this.reviewComment },
        showToast: true
      });
      this.toast.show('Review submitted', 'success');
      this.reviewComment = '';
      await this.loadProduct();
    } catch {
      /* toast handled */
    }
  }

  addToCart(): void {
    if (!this.selectedVariant || !this.product) return;
    const cart = this.cartService.getCart();
    const existing = cart.find((i) => i.variantId === this.selectedVariant!.id);
    if (existing) existing.quantity += 1;
    else {
      cart.push({
        productId: this.product.id,
        variantId: this.selectedVariant.id,
        name: this.product.name,
        size: this.selectedVariant.size,
        color: this.selectedVariant.color,
        price: this.selectedVariant.price,
        quantity: 1
      });
    }
    this.cartService.saveCart(cart);
    this.toast.show('Added to cart', 'success');
    setTimeout(() => this.router.navigate(['/cart']), 450);
  }

  buyNow(): void {
    if (!this.selectedVariant || !this.product) return;
    const item: CartItem = {
      productId: this.product.id,
      variantId: this.selectedVariant.id,
      name: this.product.name,
      size: this.selectedVariant.size,
      color: this.selectedVariant.color,
      price: this.selectedVariant.price,
      quantity: 1
    };
    this.cartService.setBuyNowItem(item);
    this.router.navigate(['/checkout']);
  }
}

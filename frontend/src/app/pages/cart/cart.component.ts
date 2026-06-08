import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { AuthService } from '../../core/services/auth.service';
import { CartService, FREE_SHIPPING_MIN } from '../../core/services/cart.service';
import { CartItem } from '../../core/models';
import { formatPrice } from '../../core/utils';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, NavbarComponent],
  templateUrl: './cart.component.html'
})
export class CartComponent implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  cart: CartItem[] = [];
  readonly formatPrice = formatPrice;
  readonly FREE_SHIPPING_MIN = FREE_SHIPPING_MIN;

  ngOnInit(): void {
    this.renderCart();
  }

  get totals() {
    return this.cartService.calcCartTotals(this.cart);
  }

  get shippingNote(): string {
    return this.totals.subtotal >= FREE_SHIPPING_MIN
      ? 'Free shipping applied'
      : `Add ${formatPrice(FREE_SHIPPING_MIN - this.totals.subtotal)} more for free shipping`;
  }

  renderCart(): void {
    this.cart = this.cartService.getCart();
  }

  updateQty(idx: number, action: 'inc' | 'dec' | 'remove'): void {
    const cart = [...this.cartService.getCart()];
    if (idx < 0 || idx >= cart.length) return;

    if (action === 'remove') {
      cart.splice(idx, 1);
    } else if (action === 'inc') {
      cart[idx].quantity += 1;
    } else if (action === 'dec') {
      if (cart[idx].quantity <= 1) cart.splice(idx, 1);
      else cart[idx].quantity -= 1;
    }

    this.cartService.saveCart(cart);
    this.renderCart();
  }

  proceedToCheckout(): void {
    if (!this.auth.loggedIn()) {
      this.auth.setPostLoginRedirect('/checkout');
      this.router.navigate(['/login']);
      return;
    }
    this.router.navigate(['/checkout']);
  }
}

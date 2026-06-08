import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models';
import { ToastService } from '../../core/services/toast.service';
import { CheckoutResponse, PromoValidation } from '../../core/models';
import { formatPrice, generateIdempotencyKey, MessageType } from '../../core/utils';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [RouterLink, FormsModule, NavbarComponent],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  lines: CartItem[] = [];
  profileAddress = '';
  promoCode = '';
  promoMsg = '';
  promoMsgType: MessageType = 'info';
  shippingAddress = '';
  saveToProfile = true;
  paymentMethod = 'CARD';
  checkoutMsg = '';
  checkoutMsgType: MessageType = 'info';
  placing = false;
  appliedPromo: { code: string; discountAmount: number } | null = null;

  readonly formatPrice = formatPrice;

  ngOnInit(): void {
    if (!this.auth.loggedIn()) {
      this.auth.setPostLoginRedirect('/checkout');
      this.router.navigate(['/login']);
      return;
    }
    this.lines = this.cartService.getCheckoutLines();
    this.loadProfile();
  }

  get totals() {
    const discount = this.appliedPromo?.discountAmount ?? 0;
    return this.cartService.calcCartTotals(this.lines, discount);
  }

  async loadProfile(): Promise<void> {
    try {
      const me = await this.api.fetch<{ address?: string }>('/api/me');
      this.profileAddress = me.address || '';
      this.shippingAddress = this.profileAddress;
    } catch {
      /* ignore */
    }
  }

  setMsg(text: string, type: MessageType, target: 'promo' | 'checkout'): void {
    if (target === 'promo') {
      this.promoMsg = text;
      this.promoMsgType = type;
    } else {
      this.checkoutMsg = text;
      this.checkoutMsgType = type;
    }
  }

  async applyPromoCode(): Promise<void> {
    const code = this.promoCode.trim();
    if (!code) {
      this.appliedPromo = null;
      this.setMsg('Enter a promo code.', 'error', 'promo');
      return;
    }

    const { subtotal } = this.cartService.calcCartTotals(this.lines);
    try {
      const result = await this.api.fetch<PromoValidation>('/api/promos/validate', {
        method: 'POST',
        body: { code, subtotal }
      });
      if (!result.valid) {
        this.appliedPromo = null;
        this.setMsg(result.message || 'Invalid promo code.', 'error', 'promo');
        return;
      }
      this.appliedPromo = { code: result.code!, discountAmount: result.discountAmount! };
      this.setMsg(`Promo ${result.code} applied (−${formatPrice(result.discountAmount!)}).`, 'success', 'promo');
      this.toast.show(`Promo ${result.code} applied`, 'success');
    } catch (e) {
      this.appliedPromo = null;
      this.setMsg(e instanceof Error ? e.message : 'Promo failed', 'error', 'promo');
    }
  }

  async placeOrder(): Promise<void> {
    if (!this.lines.length || this.placing) return;

    const promoInput = this.promoCode.trim();
    if (promoInput && (!this.appliedPromo || this.appliedPromo.code.toUpperCase() !== promoInput.toUpperCase())) {
      this.setMsg('Click Apply to validate your promo code before placing the order.', 'error', 'checkout');
      return;
    }

    this.placing = true;
    this.setMsg('Placing order…', 'info', 'checkout');

    const body: Record<string, unknown> = {
      paymentMethod: this.paymentMethod,
      items: this.lines.map((i) => ({ variantId: Number(i.variantId), quantity: Number(i.quantity) })),
      shippingAddress: this.shippingAddress.trim(),
      saveToProfile: this.saveToProfile
    };
    if (this.appliedPromo) body['promoCode'] = this.appliedPromo.code;

    try {
      const data = await this.api.fetch<CheckoutResponse>('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Idempotency-Key': generateIdempotencyKey() },
        body
      });

      if (data.paymentPending && data.paymentSessionId) {
        this.setMsg('Confirming card payment (sandbox)…', 'info', 'checkout');
        await this.api.fetch('/api/payments/sandbox/confirm', {
          method: 'POST',
          body: { sessionId: data.paymentSessionId }
        });
      }

      this.cartService.clearBuyNowItem();
      this.cartService.saveCart([]);
      this.cartService.setLastOrder(data);
      this.setMsg('Order placed successfully!', 'success', 'checkout');
      this.toast.show('Order placed successfully!', 'success', { title: 'Checkout complete' });
      setTimeout(() => this.router.navigate(['/orders']), 1200);
    } catch (e) {
      this.setMsg(e instanceof Error ? e.message : 'Checkout failed', 'error', 'checkout');
      this.placing = false;
    }
  }
}

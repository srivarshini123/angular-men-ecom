import { Injectable, inject } from '@angular/core';
import { CartItem, CartTotals } from '../models';
import { FREE_SHIPPING_MIN, SHIPPING_FLAT, TAX_RATE } from '../utils';

const CART_KEY = 'cart';
const BUY_NOW_KEY = 'buyNowItem';
const LAST_ORDER_KEY = 'lastOrder';

@Injectable({ providedIn: 'root' })
export class CartService {
  getCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const cart = raw ? JSON.parse(raw) : [];
      return Array.isArray(cart) ? cart : [];
    } catch {
      return [];
    }
  }

  saveCart(cart: CartItem[]): void {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  calcCartTotals(cart: CartItem[], discountAmount = 0): CartTotals {
    const subtotal = cart.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0);
    const discount = Math.max(0, Number(discountAmount) || 0);
    const discounted = Math.max(0, subtotal - discount);
    const tax = Math.round(discounted * TAX_RATE * 100) / 100;
    const shipping = discounted === 0 || discounted >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FLAT;
    const total = Math.round((discounted + tax + shipping) * 100) / 100;
    return { subtotal, discount, discounted, tax, shipping, total };
  }

  getBuyNowItem(): CartItem | null {
    try {
      const raw = sessionStorage.getItem(BUY_NOW_KEY);
      if (!raw) return null;
      const item = JSON.parse(raw);
      return item?.variantId ? item : null;
    } catch {
      return null;
    }
  }

  setBuyNowItem(item: CartItem): void {
    sessionStorage.setItem(BUY_NOW_KEY, JSON.stringify(item));
  }

  clearBuyNowItem(): void {
    sessionStorage.removeItem(BUY_NOW_KEY);
  }

  getCheckoutLines(): CartItem[] {
    const buyNow = this.getBuyNowItem();
    return buyNow ? [buyNow] : this.getCart();
  }

  setLastOrder(order: unknown): void {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  }

  consumeLastOrder(): Record<string, unknown> | null {
    const raw = sessionStorage.getItem(LAST_ORDER_KEY);
    sessionStorage.removeItem(LAST_ORDER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}

export { FREE_SHIPPING_MIN };
export type { CartItem, CartTotals };

import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { AdminOrder, AdminProduct, AdminPromo, ProductVariant, PromoValidation } from '../models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);

  dispatchOrders() {
    return this.api.fetch<AdminOrder[]>('/api/admin/orders/dispatch');
  }

  returnOrders() {
    return this.api.fetch<AdminOrder[]>('/api/admin/orders/returns');
  }

  completedOrders(from?: string, to?: string) {
    const params: string[] = [];
    if (from) params.push(`from=${encodeURIComponent(from)}`);
    if (to) params.push(`to=${encodeURIComponent(to)}`);
    const q = params.length ? `?${params.join('&')}` : '';
    return this.api.fetch<AdminOrder[]>(`/api/admin/orders/completed${q}`);
  }

  advanceOrder(id: number, status: string) {
    return this.api.fetch(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: { status } });
  }

  approveReturn(id: number) {
    return this.api.fetch(`/api/admin/orders/${id}/returns/approve`, { method: 'POST' });
  }

  products() {
    return this.api.fetch<AdminProduct[]>('/api/admin/products');
  }

  saveProduct(payload: Record<string, unknown>, id?: number) {
    const url = id ? `/api/admin/products/${id}` : '/api/admin/products';
    return this.api.fetch(url, { method: id ? 'PUT' : 'POST', body: payload });
  }

  deleteProduct(id: number) {
    return this.api.fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
  }

  variants(productId: number) {
    return this.api.fetch<ProductVariant[]>(`/api/admin/products/${productId}/variants`);
  }

  addVariant(productId: number, payload: Record<string, unknown>) {
    return this.api.fetch(`/api/admin/products/${productId}/variants`, { method: 'POST', body: payload });
  }

  updateVariant(variantId: number, payload: Record<string, unknown>) {
    return this.api.fetch(`/api/admin/variants/${variantId}`, { method: 'PUT', body: payload });
  }

  promos() {
    return this.api.fetch<AdminPromo[]>('/api/admin/promos');
  }

  savePromo(payload: Record<string, unknown>, id?: number) {
    const url = id ? `/api/admin/promos/${id}` : '/api/admin/promos';
    return this.api.fetch(url, { method: id ? 'PUT' : 'POST', body: payload, showToast: true });
  }

  validatePromo(code: string, subtotal: number) {
    return this.api.fetch<PromoValidation>('/api/promos/validate', {
      method: 'POST',
      body: { code, subtotal },
      showToast: true
    });
  }
}

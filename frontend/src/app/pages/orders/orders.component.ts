import { Component, OnInit, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { OrderDetail, OrderSummary } from '../../core/models';
import { formatOrderDate, formatPrice, MessageType } from '../../core/utils';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [RouterLink, FormsModule, NavbarComponent],
  templateUrl: './orders.component.html'
})
export class OrdersComponent implements OnInit {
  readonly id = input<string>();

  private readonly api = inject(ApiService);
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);

  orders: OrderSummary[] = [];
  orderDetail: OrderDetail | null = null;
  loading = true;
  error = '';
  banner: { orderId: number; total: number; discount: number; shippingAddress: string } | null = null;
  actionMsg = '';
  actionMsgType: MessageType = 'info';
  returnReason = '';

  readonly formatPrice = formatPrice;
  readonly formatOrderDate = formatOrderDate;

  constructor() {
    effect(() => {
      const orderId = this.id();
      if (orderId) {
        void this.loadDetail(orderId);
      } else {
        void this.loadList();
      }
    });
  }

  ngOnInit(): void {
    this.renderBanner();
  }

  renderBanner(): void {
    const o = this.cartService.consumeLastOrder() as {
      orderId?: number;
      total?: number;
      discount?: number;
      shippingAddress?: string;
    } | null;
    if (o?.orderId) {
      this.banner = {
        orderId: o.orderId,
        total: Number(o.total ?? 0),
        discount: Number(o.discount ?? 0),
        shippingAddress: String(o.shippingAddress ?? '—')
      };
    }
  }

  async loadList(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      this.orders = await this.api.fetch<OrderSummary[]>('/api/orders');
      this.loading = false;
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Failed to load orders';
      this.loading = false;
      this.toast.show(this.error, 'error');
    }
  }

  async loadDetail(id: string): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      this.orderDetail = await this.api.fetch<OrderDetail>(`/api/orders/${id}`);
      this.loading = false;
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Failed to load order';
      this.loading = false;
      this.toast.show(this.error, 'error');
    }
  }

  setActionMsg(text: string, type: MessageType): void {
    this.actionMsg = text;
    this.actionMsgType = type;
  }

  async cancelOrder(id: number): Promise<void> {
    if (!confirm('Cancel this order? Stock will be restored.')) return;
    try {
      await this.api.fetch(`/api/orders/${id}/cancel`, { method: 'POST' });
      this.setActionMsg('Order cancelled.', 'success');
      this.toast.show('Order cancelled', 'success');
      await this.loadDetail(String(id));
    } catch (e) {
      this.setActionMsg(e instanceof Error ? e.message : 'Cancel failed', 'error');
    }
  }

  async requestReturn(id: number): Promise<void> {
    if (!confirm('Request a return for this order?')) return;
    if (!this.returnReason.trim()) {
      this.setActionMsg('Please provide a reason for the return.', 'error');
      return;
    }
    try {
      await this.api.fetch(`/api/orders/${id}/return`, {
        method: 'POST',
        body: { reason: this.returnReason.trim() }
      });
      this.setActionMsg('Return requested.', 'success');
      this.toast.show('Return requested', 'success');
      this.returnReason = '';
      await this.loadDetail(String(id));
    } catch (e) {
      this.setActionMsg(e instanceof Error ? e.message : 'Return failed', 'error');
    }
  }
}

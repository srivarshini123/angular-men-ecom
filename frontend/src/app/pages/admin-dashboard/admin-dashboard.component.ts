import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { AdminService } from '../../core/services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminOrder, AdminProduct, AdminPromo, ProductVariant } from '../../core/models';
import { formatPrice, MessageType } from '../../core/utils';

type AdminTab = 'dispatch' | 'returns' | 'completed' | 'products' | 'inventory' | 'promotions' | 'customers' | 'reports';

const NEXT_STATUS: Record<string, { label: string; status: string }> = {
  PLACED: { label: 'Confirm', status: 'CONFIRMED' },
  CONFIRMED: { label: 'Mark packed', status: 'PACKED' },
  PACKED: { label: 'Mark shipped', status: 'SHIPPED' },
  SHIPPED: { label: 'Mark delivered', status: 'DELIVERED' }
};

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule, NavbarComponent],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly toast = inject(ToastService);

  activeTab: AdminTab = 'dispatch';
  loading = false;
  error = '';

  dispatchOrders: AdminOrder[] = [];
  returnOrders: AdminOrder[] = [];
  completedOrders: AdminOrder[] = [];
  products: AdminProduct[] = [];
  promos: AdminPromo[] = [];
  inventoryHtml = '';
  customersHtml = '';
  reportsHtml = '';

  completedFrom = '';
  completedTo = '';

  productForm = { name: '', category: '', imageUrl: '', basePrice: 0, description: '', active: true };
  editingProductId: number | null = null;
  productFormMsg = '';
  productFormMsgType: MessageType = 'info';

  variantPanelProductId: number | null = null;
  variants: ProductVariant[] = [];
  newVariant = { size: '', color: '', sku: '', price: 0, stock: 0, active: true };
  variantFormMsg = '';

  promoForm = {
    code: '',
    discountType: 'PERCENT',
    discountValue: 0,
    minSubtotal: 0,
    maxUses: '' as string | number,
    validFrom: '',
    validUntil: '',
    active: true
  };
  editingPromoId: number | null = null;
  promoAdminMsg = '';
  promoAdminMsgType: MessageType = 'info';
  promoValidateCode = '';
  promoValidateSubtotal = 0;

  readonly formatPrice = formatPrice;
  readonly nextStatus = NEXT_STATUS;
  readonly tabs: { id: AdminTab; label: string }[] = [
    { id: 'dispatch', label: 'Dispatch' },
    { id: 'returns', label: 'Returns' },
    { id: 'completed', label: 'Completed' },
    { id: 'products', label: 'Products' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'promotions', label: 'Promotions' },
    { id: 'customers', label: 'Customers' },
    { id: 'reports', label: 'Reports' }
  ];

  ngOnInit(): void {
    this.loadTab('dispatch');
  }

  switchTab(tab: AdminTab): void {
    this.activeTab = tab;
    this.loadTab(tab);
  }

  async loadTab(tab: AdminTab): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      switch (tab) {
        case 'dispatch':
          this.dispatchOrders = await this.admin.dispatchOrders();
          break;
        case 'returns':
          this.returnOrders = await this.admin.returnOrders();
          break;
        case 'completed':
          this.completedOrders = await this.admin.completedOrders(this.completedFrom, this.completedTo);
          break;
        case 'products':
          this.products = await this.admin.products();
          break;
        case 'inventory':
          await this.loadInventory();
          break;
        case 'promotions':
          this.promos = await this.admin.promos();
          break;
        case 'customers':
          await this.loadCustomers();
          break;
        case 'reports':
          await this.loadReports();
          break;
      }
      this.loading = false;
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Load failed';
      this.loading = false;
    }
  }

  async advanceOrder(id: number, status: string): Promise<void> {
    try {
      await this.admin.advanceOrder(id, status);
      await this.loadTab('dispatch');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed');
    }
  }

  async cancelOrder(id: number): Promise<void> {
    if (!confirm('Cancel this order?')) return;
    try {
      await this.admin.advanceOrder(id, 'CANCELLED');
      await this.loadTab('dispatch');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed');
    }
  }

  async approveReturn(id: number): Promise<void> {
    if (!confirm('Approve return and restore stock?')) return;
    try {
      await this.admin.approveReturn(id);
      await this.loadTab('returns');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed');
    }
  }

  filterCompleted(): void {
    this.loadTab('completed');
  }

  clearCompletedFilter(): void {
    this.completedFrom = '';
    this.completedTo = '';
    this.loadTab('completed');
  }

  resetProductForm(): void {
    this.editingProductId = null;
    this.productForm = { name: '', category: '', imageUrl: '', basePrice: 0, description: '', active: true };
    this.productFormMsg = '';
  }

  async saveProduct(): Promise<void> {
    try {
      await this.admin.saveProduct(
        {
          name: this.productForm.name,
          description: this.productForm.description,
          category: this.productForm.category,
          imageUrl: this.productForm.imageUrl.trim(),
          basePrice: Number(this.productForm.basePrice),
          active: this.productForm.active
        },
        this.editingProductId ?? undefined
      );
      this.productFormMsg = this.editingProductId ? 'Product updated.' : 'Product added.';
      this.productFormMsgType = 'success';
      this.toast.show(this.editingProductId ? 'Product updated' : 'Product added', 'success');
      this.resetProductForm();
      await this.loadTab('products');
    } catch (e) {
      this.productFormMsg = e instanceof Error ? e.message : 'Save failed';
      this.productFormMsgType = 'error';
    }
  }

  editProduct(p: AdminProduct): void {
    this.editingProductId = p.id;
    this.productForm = {
      name: p.name,
      category: p.category || '',
      imageUrl: p.imageUrl || '',
      basePrice: p.basePrice,
      description: p.description || '',
      active: p.active
    };
  }

  async deleteProduct(id: number): Promise<void> {
    if (!confirm('Delete this product (will only mark it inactive)?')) return;
    try {
      await this.admin.deleteProduct(id);
      this.toast.show('Product marked inactive', 'success');
      await this.loadTab('products');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  }

  async openVariants(productId: number): Promise<void> {
    this.variantPanelProductId = productId;
    this.variants = await this.admin.variants(productId);
  }

  async addVariant(): Promise<void> {
    if (!this.variantPanelProductId) return;
    try {
      await this.admin.addVariant(this.variantPanelProductId, {
        ...this.newVariant,
        price: Number(this.newVariant.price),
        stock: Number(this.newVariant.stock)
      });
      this.variantFormMsg = 'Variant added.';
      this.newVariant = { size: '', color: '', sku: '', price: 0, stock: 0, active: true };
      this.variants = await this.admin.variants(this.variantPanelProductId);
    } catch (e) {
      this.variantFormMsg = e instanceof Error ? e.message : 'Failed';
    }
  }

  async saveVariant(v: ProductVariant & { editSize?: string; editColor?: string; editSku?: string; editPrice?: number; editStock?: number; editActive?: boolean }): Promise<void> {
    try {
      await this.admin.updateVariant(v.id, {
        size: v.editSize ?? v.size,
        color: v.editColor ?? v.color,
        sku: v.editSku ?? v.sku,
        price: Number(v.editPrice ?? v.price),
        stock: Number(v.editStock ?? v.stock),
        active: v.editActive ?? v.active
      });
      this.toast.show('Variant saved', 'success');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Save failed');
    }
  }

  async loadInventory(): Promise<void> {
    const products = await this.admin.products();
    const lowStock: { product: AdminProduct; variant: ProductVariant }[] = [];
    for (const p of products) {
      const variants = await this.admin.variants(p.id);
      variants.forEach((v) => {
        if (v.active && v.stock <= 5) lowStock.push({ product: p, variant: v });
      });
    }
    this.inventoryHtml = `${products.length} products, ${products.filter((p) => p.active).length} active, ${lowStock.length} low-stock variants`;
    this.lowStockItems = lowStock;
  }

  lowStockItems: { product: AdminProduct; variant: ProductVariant }[] = [];

  async loadCustomers(): Promise<void> {
    const orders = await this.admin.completedOrders();
    const stats = orders.reduce<Record<string, number>>((acc, o) => {
      acc[o.customerEmail] = (acc[o.customerEmail] || 0) + 1;
      return acc;
    }, {});
    this.customersHtml = `${Object.keys(stats).length} unique customers, ${orders.length} completed orders`;
    this.customerTop = Object.entries(stats).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }

  customerTop: [string, number][] = [];

  async loadReports(): Promise<void> {
    const [dispatch, completed] = await Promise.all([this.admin.dispatchOrders(), this.admin.completedOrders()]);
    const revenue = completed.reduce((sum, o) => sum + Number(o.total), 0);
    const avg = completed.length ? revenue / completed.length : 0;
    this.reportsHtml = `Dispatch: ${dispatch.length}, Completed: ${completed.length}, Revenue: ${formatPrice(revenue)}, Avg: ${formatPrice(avg)}`;
    this.reportStats = { dispatch: dispatch.length, completed: completed.length, revenue, avg };
  }

  reportStats = { dispatch: 0, completed: 0, revenue: 0, avg: 0 };

  resetPromoForm(): void {
    this.editingPromoId = null;
    this.promoForm = { code: '', discountType: 'PERCENT', discountValue: 0, minSubtotal: 0, maxUses: '', validFrom: '', validUntil: '', active: true };
    this.promoAdminMsg = '';
  }

  editPromo(p: AdminPromo): void {
    this.editingPromoId = p.id;
    this.promoForm = {
      code: p.code,
      discountType: p.discountType,
      discountValue: p.discountValue,
      minSubtotal: p.minSubtotal,
      maxUses: p.maxUses ?? '',
      validFrom: p.validFrom ? p.validFrom.slice(0, 16) : '',
      validUntil: p.validUntil ? p.validUntil.slice(0, 16) : '',
      active: p.active
    };
  }

  async savePromo(): Promise<void> {
    if (!this.promoForm.code.trim()) {
      this.promoAdminMsg = 'Promo code is required.';
      this.promoAdminMsgType = 'error';
      return;
    }
    try {
      await this.admin.savePromo(
        {
          code: this.promoForm.code.trim(),
          discountType: this.promoForm.discountType,
          discountValue: Number(this.promoForm.discountValue),
          minSubtotal: Number(this.promoForm.minSubtotal),
          maxUses: this.promoForm.maxUses ? Number(this.promoForm.maxUses) : null,
          active: this.promoForm.active,
          validFrom: this.promoForm.validFrom ? new Date(this.promoForm.validFrom).toISOString() : null,
          validUntil: this.promoForm.validUntil ? new Date(this.promoForm.validUntil).toISOString() : null
        },
        this.editingPromoId ?? undefined
      );
      this.promoAdminMsg = `Promo ${this.promoForm.code} saved.`;
      this.promoAdminMsgType = 'success';
      this.resetPromoForm();
      this.promos = await this.admin.promos();
    } catch (e) {
      this.promoAdminMsg = e instanceof Error ? e.message : 'Save failed';
      this.promoAdminMsgType = 'error';
    }
  }

  async validatePromoAdmin(): Promise<void> {
    try {
      const result = await this.admin.validatePromo(this.promoValidateCode.trim(), this.promoValidateSubtotal);
      this.promoAdminMsg = result.valid
        ? `Promo ${result.code} is valid for ${formatPrice(result.discountAmount!)} discount.`
        : result.message || 'Promo code is not valid.';
      this.promoAdminMsgType = result.valid ? 'success' : 'error';
    } catch (e) {
      this.promoAdminMsg = e instanceof Error ? e.message : 'Validate failed';
      this.promoAdminMsgType = 'error';
    }
  }

  canCancelDispatch(status: string): boolean {
    return status === 'PLACED' || status === 'CONFIRMED';
  }
}

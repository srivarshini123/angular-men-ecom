import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ProductPage, ProductSummary } from '../../core/models';
import { formatPrice } from '../../core/utils';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [RouterLink, FormsModule, NavbarComponent],
  templateUrl: './shop.component.html'
})
export class ShopComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  products: ProductSummary[] = [];
  loading = true;
  error = '';
  currentCategory = '';
  currentQuery = '';
  searchInput = '';
  private searchDebounce?: ReturnType<typeof setTimeout>;

  readonly formatPrice = formatPrice;

  ngOnInit(): void {
    this.loadProducts();
  }

  async loadProducts(category = this.currentCategory, query = this.currentQuery): Promise<void> {
    this.loading = true;
    this.error = '';
    this.currentCategory = category;
    this.currentQuery = query;

    try {
      const params = new URLSearchParams({ page: '0', size: '12' });
      if (category) params.set('category', category);
      if (query) params.set('q', query);

      const data = await this.api.fetch<ProductPage>(`/api/products?${params}`);
      this.products = data.items;
      this.loading = false;
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Failed to load products';
      this.loading = false;
      this.toast.show(this.error, 'error');
    }
  }

  runSearch(): void {
    this.currentQuery = this.searchInput.trim();
    this.loadProducts();
  }

  onSearchInput(): void {
    clearTimeout(this.searchDebounce);
    this.searchDebounce = setTimeout(() => this.runSearch(), 350);
  }

  setCategory(category: string): void {
    this.loadProducts(category, this.currentQuery);
  }

  emptyHint(): string {
    return this.currentQuery
      ? `No products match "${this.currentQuery}".`
      : 'No products in this category.';
  }
}

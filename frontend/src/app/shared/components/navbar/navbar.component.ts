import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';

export type NavbarVariant = 'shop' | 'landing' | 'auth' | 'admin';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (variant === 'landing') {
      <header class="page-header">
        <div class="container inner">
          <a routerLink="/shop" class="flex items-center gap-2.5 group">
            <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400/20 to-amber-500/5 border border-amber-400/30 group-hover:border-amber-400 transition-colors duration-300">
              <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.467 5.99 5.99 0 0 0-1.925 3.546 5.974 5.974 0 0 1-2.133-1A3.75 3.75 0 0 0 12 18Z"></path>
              </svg>
            </div>
            <div class="flex flex-col select-none">
              <span class="text-base font-bold tracking-[0.25em] text-amber-400 uppercase leading-none font-serif">Atelier</span>
              <span class="text-[8px] tracking-[0.38em] text-slate-400 uppercase font-sans mt-1 font-semibold">Men's Threads</span>
            </div>
          </a>
          <div class="nav-links">
            <a routerLink="/login">Login</a>
            <a routerLink="/register">Register</a>
          </div>
        </div>
      </header>
    } @else {
      <nav class="navbar">
        <a [routerLink]="brandLink" class="brand">ATELIER</a>
        <div class="nav-links">
          @if (variant === 'shop' || variant === 'auth') {
            @if (variant === 'auth') {
              <a routerLink="/landing">Home</a>
            }
            @if (variant !== 'auth') {
              <a routerLink="/shop">Shop</a>
              <a routerLink="/cart">Cart</a>
              <a routerLink="/orders">Orders</a>
            }
            @if (variant === 'auth') {
              @if (showLoginLink) {
                <a routerLink="/login">Login</a>
              }
              @if (showRegisterLink) {
                <a routerLink="/register">Register</a>
              }
            }
          }
          @if (auth.loggedIn()) {
            <button type="button" class="btn btn-register" (click)="logout()">Logout</button>
            <span class="session-badge active">{{ sessionLabel }}</span>
          } @else if (variant !== 'auth') {
            <span class="session-badge">Guest</span>
          }
        </div>
      </nav>
    }
  `
})
export class NavbarComponent {
  @Input() variant: NavbarVariant = 'shop';
  @Input() brandLink = '/landing';
  @Input() showLoginLink = false;
  @Input() showRegisterLink = false;

  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);

  get sessionLabel(): string {
    const email = this.auth.email();
    return email ? `Signed in as ${email}` : 'Signed in';
  }

  async logout(): Promise<void> {
    try {
      await this.api.fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      /* ignore */
    }
    this.auth.clearSession();
    window.location.href = '/login';
  }
}

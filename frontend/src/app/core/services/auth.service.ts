import { Injectable, signal, computed } from '@angular/core';
import { getTokenRole } from '../utils';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'accessToken';
  private readonly emailKey = 'userEmail';
  private readonly redirectKey = 'postLoginRedirect';

  readonly token = signal<string | null>(this.readToken());
  readonly email = signal<string | null>(sessionStorage.getItem(this.emailKey));

  readonly loggedIn = computed(() => !!this.token());
  readonly role = computed(() => {
    const t = this.token();
    return t ? getTokenRole(t) : null;
  });

  getToken(): string | null {
    return this.token();
  }

  setSession(accessToken: string, email?: string): void {
    sessionStorage.setItem(this.tokenKey, accessToken);
    this.token.set(accessToken);
    if (email) {
      sessionStorage.setItem(this.emailKey, email);
      this.email.set(email);
    }
  }

  clearSession(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.emailKey);
    this.token.set(null);
    this.email.set(null);
  }

  setPostLoginRedirect(path: string): void {
    sessionStorage.setItem(this.redirectKey, path);
  }

  consumePostLoginRedirect(): string | null {
    const path = sessionStorage.getItem(this.redirectKey);
    sessionStorage.removeItem(this.redirectKey);
    return path;
  }

  private readToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }
}

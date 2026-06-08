import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.loggedIn()) return true;
  auth.setPostLoginRedirect(router.url);
  return router.createUrlTree(['/login']);
};

export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const api = inject(ApiService);

  if (!auth.loggedIn()) {
    auth.setPostLoginRedirect('/admin');
    return router.createUrlTree(['/login']);
  }

  try {
    const me = await api.fetch<{ role: string }>('/api/me');
    if (me.role === 'ADMIN') return true;
  } catch {
    /* ignore */
  }
  return router.createUrlTree(['/shop']);
};

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly base = '';

  async fetch<T>(
    path: string,
    options: {
      method?: string;
      body?: unknown;
      headers?: Record<string, string>;
      showToast?: boolean;
    } = {}
  ): Promise<T> {
    const method = options.method ?? 'GET';
    let headers = new HttpHeaders(options.headers ?? {});

    if (options.body && !headers.has('Content-Type')) {
      headers = headers.set('Content-Type', 'application/json');
    }

    try {
      const result = await firstValueFrom(
        this.http.request<T>(method, `${this.base}${path}`, {
          body: options.body,
          headers,
          withCredentials: true,
          observe: 'body'
        })
      );
      return result as T;
    } catch (err) {
      const msg = this.extractError(err);
      if (options.showToast) {
        this.toast.show(msg, 'error');
      }
      throw new Error(msg);
    }
  }

  private extractError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as { message?: string } | null;
      return body?.message || err.statusText || 'Request failed';
    }
    if (err instanceof Error) return err.message;
    return 'Request failed';
  }
}

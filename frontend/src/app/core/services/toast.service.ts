import { Injectable } from '@angular/core';
import { MessageType, normalizeMsgType } from '../utils';

export interface ToastOptions {
  title?: string;
  duration?: number;
}

interface ToastItem {
  id: number;
  message: string;
  type: MessageType;
  title: string;
  duration: number;
}

const TOAST_ICONS: Record<MessageType, string> = {
  success: '✓',
  error: '✕',
  info: 'i',
  warning: '!'
};

const TOAST_TITLES: Record<MessageType, string> = {
  success: 'Success',
  error: 'Error',
  info: 'Notice',
  warning: 'Warning'
};

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly toasts: ToastItem[] = [];

  show(message: string, type: MessageType | 'ok' | 'err' = 'info', options: ToastOptions = {}): void {
    if (!message) return;
    const t = normalizeMsgType(type);
    const duration = options.duration ?? (t === 'error' ? 5500 : 4200);
    const toast: ToastItem = {
      id: ++this.nextId,
      message,
      type: t,
      title: options.title || TOAST_TITLES[t],
      duration
    };
    this.toasts.push(toast);
    setTimeout(() => this.dismiss(toast.id), duration);
  }

  dismiss(id: number): void {
    const idx = this.toasts.findIndex((t) => t.id === id);
    if (idx >= 0) this.toasts.splice(idx, 1);
  }

  icon(type: MessageType): string {
    return TOAST_ICONS[type];
  }
}

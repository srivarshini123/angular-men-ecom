import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-stack',
  standalone: true,
  template: `
    <div id="toast-stack" aria-live="polite" aria-relevant="additions">
      @for (toast of toastService.toasts; track toast.id) {
        <div class="toast-card toast-card--{{ toast.type }}" role="alert">
          <span class="toast-card__icon" aria-hidden="true">{{ toastService.icon(toast.type) }}</span>
          <div class="toast-card__body">
            <div class="toast-card__title">{{ toast.title }}</div>
            <div class="toast-card__text">{{ toast.message }}</div>
          </div>
          <button type="button" class="toast-card__close" aria-label="Dismiss" (click)="toastService.dismiss(toast.id)">×</button>
        </div>
      }
    </div>
  `
})
export class ToastStackComponent {
  readonly toastService = inject(ToastService);
}

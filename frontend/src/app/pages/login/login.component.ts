import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { LoginResponse } from '../../core/models';
import { getTokenRole, MessageType } from '../../core/utils';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule, NavbarComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  showForgot = false;
  loginEmail = '';
  loginPassword = '';
  loginPasswordVisible = false;
  loginMsg = '';
  loginMsgType: MessageType = 'info';

  forgotEmail = '';
  resetEmail = '';
  resetOtp = '';
  resetPassword = '';
  resetPasswordVisible = false;
  forgotMsg = '';
  forgotMsgType: MessageType = 'info';
  resetMsg = '';
  resetMsgType: MessageType = 'info';
  showResetBox = false;

  setMsg(text: string, type: MessageType, target: 'login' | 'forgot' | 'reset'): void {
    if (target === 'login') {
      this.loginMsg = text;
      this.loginMsgType = type;
    } else if (target === 'forgot') {
      this.forgotMsg = text;
      this.forgotMsgType = type;
    } else {
      this.resetMsg = text;
      this.resetMsgType = type;
    }
  }

  togglePassword(field: 'login' | 'reset'): void {
    if (field === 'login') this.loginPasswordVisible = !this.loginPasswordVisible;
    else this.resetPasswordVisible = !this.resetPasswordVisible;
  }

  async login(): Promise<void> {
    try {
      const data = await this.api.fetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: { email: this.loginEmail, password: this.loginPassword }
      });
      this.auth.setSession(data.accessToken, this.loginEmail);
      this.setMsg('Logged in! Redirecting…', 'success', 'login');
      this.toast.show('Welcome back', 'success');

      const storedNext = this.auth.consumePostLoginRedirect();
      let next = storedNext || '/shop';
      if (!storedNext) {
        const role = getTokenRole(data.accessToken);
        if (role === 'ADMIN') next = '/admin';
      }
      setTimeout(() => this.router.navigateByUrl(next), 800);
    } catch (e) {
      this.setMsg(e instanceof Error ? e.message : 'Login failed', 'error', 'login');
    }
  }

  async sendResetCode(): Promise<void> {
    this.resetEmail = this.forgotEmail.trim();
    try {
      const data = await this.api.fetch<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: { email: this.resetEmail }
      });
      this.setMsg(data.message, 'success', 'forgot');
      this.showResetBox = true;
    } catch (e) {
      this.setMsg(e instanceof Error ? e.message : 'Request failed', 'error', 'forgot');
    }
  }

  async updatePassword(): Promise<void> {
    try {
      await this.api.fetch('/api/auth/reset-password', {
        method: 'POST',
        body: {
          email: this.resetEmail || this.forgotEmail.trim(),
          otp: this.resetOtp,
          newPassword: this.resetPassword
        }
      });
      this.setMsg('Password updated. You can log in.', 'success', 'reset');
      this.toast.show('Password updated', 'success');
      this.showForgot = false;
    } catch (e) {
      this.setMsg(e instanceof Error ? e.message : 'Reset failed', 'error', 'reset');
    }
  }
}

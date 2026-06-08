import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MessageType } from '../../core/utils';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, FormsModule, NavbarComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  phone = '';
  address = '';
  dob = '';
  regPasswordVisible = false;
  confirmPasswordVisible = false;
  regMsg = '';
  regMsgType: MessageType = 'info';
  otpCode = '';
  otpMsg = '';
  otpMsgType: MessageType = 'info';
  showOtpBox = false;
  pendingEmail = '';

  setMsg(text: string, type: MessageType, target: 'reg' | 'otp'): void {
    if (target === 'reg') {
      this.regMsg = text;
      this.regMsgType = type;
    } else {
      this.otpMsg = text;
      this.otpMsgType = type;
    }
  }

  togglePassword(field: 'reg' | 'confirm'): void {
    if (field === 'reg') this.regPasswordVisible = !this.regPasswordVisible;
    else this.confirmPasswordVisible = !this.confirmPasswordVisible;
  }

  async register(): Promise<void> {
    if (this.password !== this.confirmPassword) {
      this.setMsg('Passwords do not match.', 'error', 'reg');
      return;
    }
    try {
      await this.api.fetch('/api/auth/register', {
        method: 'POST',
        body: {
          username: this.username,
          email: this.email,
          password: this.password,
          phone: this.phone,
          address: this.address,
          dob: this.dob
        }
      });
      this.pendingEmail = this.email;
      this.setMsg('Registered. Check your email for the OTP.', 'success', 'reg');
      this.toast.show('Registration started — check your email', 'success');
      this.showOtpBox = true;
    } catch (e) {
      this.setMsg(e instanceof Error ? e.message : 'Registration failed', 'error', 'reg');
    }
  }

  async verifyOtp(): Promise<void> {
    try {
      await this.api.fetch('/api/auth/verify-otp', {
        method: 'POST',
        body: { email: this.pendingEmail || this.email, otp: this.otpCode }
      });
      this.setMsg('Verified! You can login now.', 'success', 'otp');
      this.toast.show('Email verified', 'success');
    } catch (e) {
      this.setMsg(e instanceof Error ? e.message : 'Verification failed', 'error', 'otp');
    }
  }

  async resendOtp(): Promise<void> {
    try {
      await this.api.fetch('/api/auth/resend-otp', {
        method: 'POST',
        body: { email: this.pendingEmail || this.email }
      });
      this.setMsg('OTP resent. Check your email.', 'success', 'otp');
      this.toast.show('OTP resent', 'info');
    } catch (e) {
      this.setMsg(e instanceof Error ? e.message : 'Resend failed', 'error', 'otp');
    }
  }
}

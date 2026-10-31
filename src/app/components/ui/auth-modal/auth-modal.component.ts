import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div class="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 text-slate-900">
        <!-- Header -->
        <div class="p-6 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-sm">
              <i class="fa-solid" [ngClass]="mode === 'forgot' ? 'fa-key' : (mode === 'register' ? 'fa-user-plus' : 'fa-arrow-right-to-bracket')"></i>
            </div>
            <div>
              <h3 class="text-lg font-black uppercase tracking-tight text-slate-800">
                {{ mode === 'login' ? 'Вхід в акаунт' : (mode === 'register' ? 'Реєстрація' : 'Відновлення паролю') }}
              </h3>
              <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {{ mode === 'forgot' ? 'Отримайте посилання на пошту' : 'Синхронізація через Firebase' }}
              </p>
            </div>
          </div>
          <button (click)="close.emit()" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-black hover:bg-slate-200 transition-colors">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Form Body -->
        <div class="p-6 space-y-4">
          <!-- Google Auth button (only in login/register) -->
          <button *ngIf="mode !== 'forgot'" (click)="onGoogleLogin()" [disabled]="isLoading"
            class="w-full py-3.5 px-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-black text-slate-700 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-3 transition-all active:scale-98 shadow-sm">
            <i class="fa-brands fa-google text-rose-500 text-base"></i>
            <span>Увійти через Google</span>
          </button>

          <div *ngIf="mode !== 'forgot'" class="flex items-center gap-3 my-2">
            <div class="h-px bg-slate-200 flex-1"></div>
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Або через Email</span>
            <div class="h-px bg-slate-200 flex-1"></div>
          </div>

          <!-- Email Input -->
          <div>
            <label class="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 px-1">Електронна пошта</label>
            <div class="relative">
              <i class="fa-solid fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
              <input type="email" [(ngModel)]="email" placeholder="example@mail.com"
                class="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all font-bold text-sm text-slate-800">
            </div>
          </div>

          <!-- Password Input (not in forgot) -->
          <div *ngIf="mode !== 'forgot'">
            <div class="flex items-center justify-between mb-1.5 px-1">
              <label class="text-[10px] font-black uppercase tracking-widest text-slate-400">Пароль</label>
              <button *ngIf="mode === 'login'" (click)="mode = 'forgot'" class="text-[10px] font-black text-indigo-600 hover:underline">
                Забули пароль?
              </button>
            </div>
            <div class="relative">
              <i class="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
              <input [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" placeholder="••••••••"
                class="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all font-bold text-sm text-slate-800">
              <button type="button" (click)="showPassword = !showPassword" class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-black">
                <i class="fa-solid" [ngClass]="showPassword ? 'fa-eye-slash' : 'fa-eye'"></i>
              </button>
            </div>
          </div>

          <!-- Error message -->
          <div *ngIf="errorMsg" class="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-600 text-xs font-bold flex items-center gap-2">
            <i class="fa-solid fa-circle-exclamation shrink-0"></i>
            <span>{{ errorMsg }}</span>
          </div>

          <!-- Success message for forgot password -->
          <div *ngIf="successMsg" class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs font-bold leading-relaxed flex items-start gap-2.5">
            <i class="fa-solid fa-circle-check text-emerald-500 mt-0.5 shrink-0"></i>
            <span>{{ successMsg }}</span>
          </div>

          <!-- Submit Button -->
          <button (click)="onSubmit()" [disabled]="isLoading"
            class="w-full py-4 rounded-2xl bg-black text-white font-black text-xs uppercase tracking-wider hover:bg-neutral-800 active:scale-98 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2 mt-2">
            <i *ngIf="isLoading" class="fa-solid fa-spinner fa-spin"></i>
            <span>
              {{ mode === 'login' ? 'Увійти' : (mode === 'register' ? 'Створити акаунт' : 'Надіслати посилання') }}
            </span>
          </button>

          <!-- Toggle mode -->
          <div class="text-center pt-2">
            <p *ngIf="mode === 'login'" class="text-xs text-slate-500 font-bold">
              Немає акаунта? 
              <button (click)="switchMode('register')" class="text-indigo-600 font-black hover:underline ml-1">Зареєструватися</button>
            </p>
            <p *ngIf="mode === 'register'" class="text-xs text-slate-500 font-bold">
              Вже маєте акаунт? 
              <button (click)="switchMode('login')" class="text-indigo-600 font-black hover:underline ml-1">Увійти</button>
            </p>
            <p *ngIf="mode === 'forgot'" class="text-xs text-slate-500 font-bold">
              Згадали пароль? 
              <button (click)="switchMode('login')" class="text-indigo-600 font-black hover:underline ml-1">Повернутися до входу</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AuthModalComponent {
  authService = inject(AuthService);
  toast = inject(ToastService);

  @Output() close = new EventEmitter<void>();

  mode: 'login' | 'register' | 'forgot' = 'login';
  email = '';
  password = '';
  showPassword = false;
  isLoading = false;
  errorMsg: string | null = null;
  successMsg: string | null = null;

  switchMode(newMode: 'login' | 'register' | 'forgot') {
    this.mode = newMode;
    this.errorMsg = null;
    this.successMsg = null;
  }

  async onGoogleLogin() {
    this.isLoading = true;
    this.errorMsg = null;
    try {
      await this.authService.loginWithGoogle();
      this.toast.show('Успішний вхід через Google!', 'success');
      this.close.emit();
    } catch (err: any) {
      this.errorMsg = err.message;
    } finally {
      this.isLoading = false;
    }
  }

  async onSubmit() {
    this.errorMsg = null;
    this.successMsg = null;

    if (!this.email.trim()) {
      this.errorMsg = 'Будь ласка, вкажіть email';
      return;
    }

    if (this.mode !== 'forgot' && !this.password) {
      this.errorMsg = 'Введіть пароль';
      return;
    }

    this.isLoading = true;
    try {
      if (this.mode === 'login') {
        await this.authService.login(this.email.trim(), this.password);
        this.toast.show('Раді бачити вас знову!', 'success');
        this.close.emit();
      } else if (this.mode === 'register') {
        await this.authService.register(this.email.trim(), this.password);
        this.toast.show('Акаунт успішно створено!', 'success');
        this.close.emit();
      } else if (this.mode === 'forgot') {
        await this.authService.resetPassword(this.email.trim());
        this.successMsg = `Лист із посиланням для зміни паролю надіслано на ${this.email}. Перевірте вхідні та папку Спам.`;
      }
    } catch (err: any) {
      this.errorMsg = err.message;
    } finally {
      this.isLoading = false;
    }
  }
}

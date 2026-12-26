import { Component, inject, Output, EventEmitter } from '@angular/core';
import { FinanceDataService, Subscription } from '../../../services/finance-data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-subscriptions-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-container overflow-hidden h-full">
      <div class="p-4 md:p-6 border-b border-slate-100 flex justify-between items-center mb-4">
        <div>
          <h3 class="text-lg md:text-xl font-bold text-slate-800 drop-shadow-sm flex items-center gap-2">
            <i class="fa-solid fa-repeat text-indigo-500"></i>
            Активні підписки
          </h3>
          <p class="text-[11px] text-slate-400 font-medium">Регулярні платежі • Торкніться картки для деталей</p>
        </div>
        <button (click)="addSubscriptionClicked.emit()" class="w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-black hover:text-white transition-all active:scale-95 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center p-2">
        <div *ngFor="let s of subscriptions()" class="flip-card cursor-pointer" (click)="onSubscriptionClick(s)">
          <div class="flip-card-inner">
            <!-- FRONT -->
            <div class="flip-card-front p-4 flex flex-col justify-between text-left" [style.background]="getSubGradient(s.name)">
              <!-- Top Row: Chip + Period & Status -->
              <div class="flex items-center justify-between w-full">
                <svg class="w-7 h-5 shrink-0" viewBox="0 0 36 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="0.5" y="0.5" width="35" height="25" rx="4.5" fill="url(#subChipGrad)" stroke="#d4af37" stroke-opacity="0.6"/>
                  <path d="M0.5 9.5H11.5M24.5 9.5H35.5M0.5 16.5H11.5M24.5 16.5H35.5M11.5 0.5V25.5M24.5 0.5V25.5M11.5 13H24.5" stroke="#8a6d1c" stroke-opacity="0.55" stroke-width="1"/>
                  <defs>
                    <linearGradient id="subChipGrad" x1="0" y1="0" x2="36" y2="26" gradientUnits="userSpaceOnUse">
                      <stop stop-color="#f7e08a"/>
                      <stop offset="0.5" stop-color="#e5b94c"/>
                      <stop offset="1" stop-color="#b88921"/>
                    </linearGradient>
                  </defs>
                </svg>

                <div class="flex items-center gap-2">
                  <span class="text-[8px] font-extrabold tracking-[0.18em] text-white/80 uppercase">{{ getPeriodLabel(s.period) }}</span>
                  <div class="flex items-center gap-1 bg-black/30 px-2 py-0.5 rounded-full backdrop-blur-sm">
                    <span class="w-1.5 h-1.5 rounded-full" [ngClass]="getDaysLeft(s.nextPaymentDate) <= 3 ? 'bg-rose-400 animate-pulse' : 'bg-emerald-400'"></span>
                    <span class="text-[9px] font-mono text-white/90">{{ getDaysLeft(s.nextPaymentDate) }}d</span>
                  </div>
                </div>
              </div>

              <!-- Middle Row: Price -->
              <div class="my-auto pt-1">
                <p class="font-mono text-lg font-extrabold tracking-wide text-white drop-shadow-sm truncate">
                  {{ s.price | currency:s.currency:'symbol-narrow':'1.0-2' }}
                </p>
              </div>

              <!-- Bottom Row: Name, Next Bill & Monogram -->
              <div class="flex items-end justify-between w-full gap-2">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 text-white/60 mb-0.5">
                    <span class="text-[7px] font-bold uppercase tracking-wider leading-none">NEXT<br>BILL</span>
                    <span class="font-mono text-[10px] font-bold text-white/85">{{ s.nextPaymentDate | date:'MM/yy' }}</span>
                  </div>
                  <p class="text-[10px] font-bold tracking-wider text-white/90 truncate uppercase">{{ s.name }}</p>
                </div>

                <div class="w-8 h-8 rounded-lg bg-white/15 border border-white/25 backdrop-blur-sm flex items-center justify-center font-black text-xs text-white shrink-0">
                  {{ s.name.slice(0, 2).toUpperCase() }}
                </div>
              </div>
            </div>

            <!-- BACK -->
            <div class="flip-card-back" [style.background]="getSubGradient(s.name)">
              <div class="strip"></div>
              <div class="mstrip">
                <span class="text-[8px] text-slate-500 font-mono tracking-tighter pl-1">AUTO-RENEW</span>
              </div>
              <div class="sstrip">
                <p class="code font-mono">CVV</p>
              </div>

              <div class="back-details">
                <div class="text-[10px] text-white/90 font-bold mb-0.5">
                  Витрачено: {{ getTotalSpentInUserCurrency(s) | currency:userCurrency:'symbol-narrow':'1.0-0' }}
                </div>
                <div class="text-[9px] text-white/60">
                  Наступна оплата: {{ s.nextPaymentDate | date:'d MMMM yyyy':'':'uk-UA' }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card-container {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(12px);
      border-radius: 1.5rem;
      padding: 1.25rem;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
    }

    .flip-card {
      background-color: transparent;
      width: 248px;
      height: 156px;
      perspective: 1000px;
      color: white;
      user-select: none;
    }

    .strip {
      position: absolute;
      background-color: black;
      width: 15em;
      height: 1.5em;
      top: 2.4em;
      left: 0;
      background: repeating-linear-gradient(
        45deg,
        #303030,
        #303030 10px,
        #202020 10px,
        #202020 20px
      );
    }

    .mstrip {
      position: absolute;
      background-color: rgb(255, 255, 255);
      width: 8em;
      height: 0.8em;
      top: 5em;
      left: .8em;
      border-radius: 2.5px;
      display: flex;
      align-items: center;
    }

    .sstrip {
      position: absolute;
      background-color: rgb(255, 255, 255);
      width: 4.1em;
      height: 0.8em;
      top: 5em;
      left: 10em;
      border-radius: 2.5px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .code {
      font-weight: bold;
      text-align: center;
      margin: .2em;
      color: black;
      font-size: 0.55em;
      line-height: 1;
    }

    .back-details {
      position: absolute;
      bottom: 1.5em;
      left: 0;
      right: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0 1em;
    }

    .flip-card-inner {
      position: relative;
      width: 100%;
      height: 100%;
      text-align: center;
      transition: transform 0.8s;
      transform-style: preserve-3d;
    }

    @media (hover: hover) and (pointer: fine) {
      .flip-card:hover .flip-card-inner {
        transform: rotateY(180deg);
      }
    }

    .flip-card-front, .flip-card-back {
      box-shadow: 0 8px 14px 0 rgba(0,0,0,0.2);
      position: absolute;
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: 100%;
      height: 100%;
      -webkit-backface-visibility: hidden;
      backface-visibility: hidden;
      border-radius: 1rem;
      overflow: hidden;
    }

    .flip-card-front {
      box-shadow: rgba(0, 0, 0, 0.4) 0px 2px 2px, rgba(0, 0, 0, 0.3) 0px 7px 13px -3px, rgba(0, 0, 0, 0.2) 0px -1px 0px inset;
      background-color: #171717;
    }

    .flip-card-back {
      box-shadow: rgba(0, 0, 0, 0.4) 0px 2px 2px, rgba(0, 0, 0, 0.3) 0px 7px 13px -3px, rgba(0, 0, 0, 0.2) 0px -1px 0px inset;
      background-color: #171717;
      transform: rotateY(180deg);
    }
  `]
})
export class SubscriptionsListComponent {
  financeData = inject(FinanceDataService);
  subscriptions = this.financeData.subscriptions;

  @Output() subscriptionClicked = new EventEmitter<Subscription>();
  @Output() addSubscriptionClicked = new EventEmitter<void>();

  get userCurrency() {
    return this.financeData.userSettings().currency;
  }

  getPriceInUserCurrency(s: Subscription): number {
    return s.priceUah * this.financeData.getExchangeRate('UAH', this.userCurrency);
  }

  getTotalSpentInUserCurrency(s: Subscription): number {
    return s.totalSpent * this.financeData.getExchangeRate(s.currency, this.userCurrency);
  }

  getDaysLeft(date: Date): number {
    const today = new Date();
    const diffTime = (date instanceof Date ? date : new Date(date)).getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }

  getPeriodLabel(period: string): string {
    const labels: Record<string, string> = {
      'monthly': 'monthly',
      '3months': 'quarterly',
      'yearly': 'annual',
      'custom': 'custom'
    };
    return labels[period] || period;
  }

  getSubGradient(name: string): string {
    const lower = (name || '').toLowerCase();
    if (lower.includes('net') || lower.includes('you')) return 'linear-gradient(135deg, #e50914 0%, #171717 100%)';
    if (lower.includes('spo')) return 'linear-gradient(135deg, #1db954 0%, #171717 100%)';
    if (lower.includes('app') || lower.includes('icl')) return 'linear-gradient(135deg, #383838 0%, #0c0c0c 100%)';
    if (lower.includes('git') || lower.includes('chat') || lower.includes('ai')) return 'linear-gradient(135deg, #6366f1 0%, #171717 100%)';
    return 'linear-gradient(135deg, #2b2b2b 0%, #111111 100%)';
  }

  onSubscriptionClick(s: Subscription) {
    this.subscriptionClicked.emit(s);
  }
}

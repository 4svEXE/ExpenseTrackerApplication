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
          <p class="text-[11px] text-slate-400 font-medium">Регулярні платежі • Наведіть на картку для деталей</p>
        </div>
        <button (click)="addSubscriptionClicked.emit()" class="w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-black hover:text-white transition-all active:scale-95 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center p-2">
        <div *ngFor="let s of subscriptions()" class="flip-card cursor-pointer" (click)="onSubscriptionClick(s)">
          <div class="flip-card-inner">
            <!-- FRONT -->
            <div class="flip-card-front" [style.background]="getSubGradient(s.name)">
              <p class="heading_8264 uppercase">{{ getPeriodLabel(s.period) }}</p>
              
              <!-- Brand Logo / Monogram -->
              <div class="logo-sub flex items-center justify-center font-black text-xs">
                {{ s.name.slice(0, 2).toUpperCase() }}
              </div>

              <!-- Chip -->
              <svg version="1.1" class="chip" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="30px" height="30px" viewBox="0 0 50 50">
                <image width="50" height="50" x="0" y="0" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAMAAAAp4XiDAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAB6VBMVEUAAACNcTiVeUKVeUOYfEaafEeUeUSYfEWZfEaykleyklaXe0SWekSZZjOYfEWYe0WXfUWXe0WcgEicfkiXe0SVekSXekSWekKYe0a9nF67m12ZfUWUeEaXfESVekOdgEmVeUWWekSniU+VeUKVeUOrjFKYfEWliE6WeESZe0GSe0WYfES7ml2Xe0WXeESUeEOWfEWcf0eWfESXe0SXfEWYekSVeUKXfEWxklawkVaZfEWWekOUekOWekSYfESZe0eXekWYfEWZe0WZe0eVeUSWeETAnmDCoWLJpmbxy4P1zoXwyoLIpWbjvXjivnjgu3bfu3beunWvkFWxkle/nmDivXiWekTnwXvkwHrCoWOuj1SXe0TEo2TDo2PlwHratnKZfEbQrWvPrWuafUfbt3PJp2agg0v0zYX0zYSfgkvKp2frxX7mwHrlv3rsxn/yzIPgvHfduXWXe0XuyIDzzISsjVO1lVm0lFitjVPzzIPqxX7duna0lVncuHTLqGjvyIHeuXXxyYGZfUayk1iyk1e2lln1zYTEomO2llrbtnOafkjFpGSbfkfZtXLhvHfkv3nqxH3mwXujhU3KqWizlFilh06khk2fgkqsjlPHpWXJp2erjVOhg0yWe0SliE+XekShhEvAn2D///+gx8TWAAAARnRSTlMACVCTtsRl7Pv7+vxkBab7pZv5+ZlL/UnU/f3SJCVe+Fx39naA9/75XSMh0/3SSkia+pil/KRj7Pr662JPkrbP7OLQ0JFOijI1MwAAAAFiS0dEorDd34wAAAAJcEhZcwAACxMAAAsTAQCanBgAAAAHdElNRQfnAg0IDx2lsiuJAAACLElEQVRIx2NgGAXkAUYmZhZWPICFmYkRVQcbOwenmzse4MbFzc6DpIGXj8PD04sA8PbhF+CFaxEU8iWkAQT8hEVgOkTF/InR4eUVICYO1SIhCRMLDAoKDvFDVhUaEhwUFAjjSUlDdMiEhcOEItzdI6OiYxA6YqODIt3dI2DcuDBZsBY5eVTr4xMSYcyk5BRUOXkFsBZFJTQnp6alQxgZmVloUkrKYC0qqmji2WE5EEZuWB6alKoKdi35YQUQRkFYPpFaCouKIYzi6EDitJSUlsGY5RWVRGjJLyxNy4ZxqtIqqvOxaVELQwZFZdkIJVU1RSiSalAt6rUwUBdWG1CP6pT6gNqwOrgCdQyHNYR5YQFhDXj8MiK1IAeyN6aORiyBjByVTc0FqBoKWpqwRCVSgilOaY2OaUPw29qjOzqLvTAchpos47u6EZyYnngUSRwpuTe6D+6qaFQdOPNLRzOM1dzhRZyW+CZouHk3dWLXglFcFIflQhj9YWjJGlZcaKAVSvjyPrRQ0oQVKDAQHlYFYUwIm4gqExGmBSkutaVQJeomwViTJqPK6OhCy2Q9sQBk8cY0DxjTJw0lAQWK6cOKfgNhpKK7ZMpUeF3jPa28BCETamiEqJKM+X1gxvWXpoUjVIVPnwErw71nmpgiqiQGBjNzbgs3j1nus+fMndc+Cwm0T52/oNR9lsdCS24ra7Tq1cbWjpXV3sHRCb1idXZ0sGdltXNxRateRwHRAACYHutzk/2I5QAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyMy0wMi0xM1QwODoxNToyOSswMDowMEUnN7UAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjMtMDItMTNUMDg6MTU6MjkrMDA6MDA0eo8JAAAAKHRFWHRkYXRlOnRpbWVzdGFtcAAyMDIzLTAyLTEzVDA4OjE1OjI5KzAwOjAwY2+u1gAAAABJRU5ErkJggg=="></image>
              </svg>

              <!-- Contactless / Status indicator -->
              <div class="contactless-sub flex items-center gap-1">
                <span class="w-2 h-2 rounded-full" [ngClass]="getDaysLeft(s.nextPaymentDate) <= 3 ? 'bg-rose-400 animate-pulse' : 'bg-emerald-400'"></span>
                <span class="text-[9px] font-mono text-white/80">{{ getDaysLeft(s.nextPaymentDate) }}d</span>
              </div>

              <!-- Price as card number -->
              <p class="number font-mono tracking-wider">
                {{ s.price | currency:s.currency:'symbol-narrow':'1.0-2' }}
              </p>

              <p class="valid_thru">NEXT BILL</p>
              <p class="date_8264 font-mono">{{ s.nextPaymentDate | date:'MM/yy' }}</p>
              <p class="name tracking-wide truncate max-w-[140px]">{{ s.name | uppercase }}</p>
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
      width: 240px;
      height: 154px;
      perspective: 1000px;
      color: white;
      user-select: none;
    }

    .heading_8264 {
      position: absolute;
      letter-spacing: .2em;
      font-size: 0.5em;
      top: 2em;
      left: 17em;
      font-weight: 800;
      color: rgba(255, 255, 255, 0.85);
    }

    .logo-sub {
      position: absolute;
      top: 5.5em;
      right: 1.5em;
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.25);
      backdrop-filter: blur(4px);
    }

    .chip {
      position: absolute;
      top: 2.3em;
      left: 1.5em;
    }

    .contactless-sub {
      position: absolute;
      top: 2.2em;
      right: 1.5em;
      background: rgba(0, 0, 0, 0.3);
      padding: 0.15em 0.5em;
      border-radius: 999px;
      backdrop-filter: blur(4px);
    }

    .number {
      position: absolute;
      font-weight: 800;
      font-size: .85em;
      top: 7.2em;
      left: 1.2em;
      letter-spacing: 0.05em;
      text-shadow: 0 1px 2px rgba(0,0,0,0.4);
    }

    .valid_thru {
      position: absolute;
      font-weight: bold;
      top: 635.8em;
      font-size: .01em;
      left: 140.3em;
    }

    .date_8264 {
      position: absolute;
      font-weight: bold;
      font-size: 0.5em;
      top: 13.6em;
      left: 2.5em;
      color: rgba(255, 255, 255, 0.8);
    }

    .name {
      position: absolute;
      font-weight: bold;
      font-size: 0.55em;
      top: 15.5em;
      left: 2.2em;
      text-shadow: 0 1px 2px rgba(0,0,0,0.4);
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

    .flip-card:hover .flip-card-inner {
      transform: rotateY(180deg);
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

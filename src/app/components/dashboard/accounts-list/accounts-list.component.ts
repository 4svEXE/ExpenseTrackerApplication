import { Component, inject, Output, EventEmitter, signal } from '@angular/core';
import { FinanceDataService, AccountBalance } from '../../../services/finance-data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-accounts-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-container h-full pt-6 pb-6">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h3 class="text-lg md:text-xl font-bold text-slate-800 drop-shadow-sm flex items-center gap-2">
            <i class="fa-solid fa-credit-card text-slate-400"></i>
            Рахунки та Картки
          </h3>
          <p class="text-[11px] text-slate-400 font-medium">Наведіть або торкніться картки для деталей</p>
        </div>
        <button (click)="addAccountClicked.emit()" class="w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-black hover:text-white transition-all active:scale-95 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center">
        <div *ngFor="let acc of accounts()" class="flip-card cursor-pointer" (click)="onAccountClick(acc)">
          <div class="flip-card-inner">
            <!-- FRONT -->
            <div class="flip-card-front" [style.background]="getCardGradient(acc.color)">
              <p class="heading_8264">{{ getCardBrand(acc) }}</p>
              
              <!-- Mastercard / Visa Circles Logo -->
              <svg class="logo" xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 48 48">
                <path fill="#ff9800" d="M32 10A14 14 0 1 0 32 38A14 14 0 1 0 32 10Z"></path>
                <path fill="#d50000" d="M16 10A14 14 0 1 0 16 38A14 14 0 1 0 16 10Z"></path>
                <path fill="#ff3d00" d="M18,24c0,4.755,2.376,8.95,6,11.48c3.624-2.53,6-6.725,6-11.48s-2.376-8.95-6-11.48 C20.376,15.05,18,19.245,18,24z"></path>
              </svg>

              <!-- Gold Chip -->
              <svg version="1.1" class="chip" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="30px" height="30px" viewBox="0 0 50 50">
                <image width="50" height="50" x="0" y="0" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAMAAAAp4XiDAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAB6VBMVEUAAACNcTiVeUKVeUOYfEaafEeUeUSYfEWZfEaykleyklaXe0SWekSZZjOYfEWYe0WXfUWXe0WcgEicfkiXe0SVekSXekSWekKYe0a9nF67m12ZfUWUeEaXfESVekOdgEmVeUWWekSniU+VeUKVeUOrjFKYfEWliE6WeESZe0GSe0WYfES7ml2Xe0WXeESUeEOWfEWcf0eWfESXe0SXfEWYekSVeUKXfEWxklawkVaZfEWWekOUekOWekSYfESZe0eXekWYfEWZe0WZe0eVeUSWeETAnmDCoWLJpmbxy4P1zoXwyoLIpWbjvXjivnjgu3bfu3beunWvkFWxkle/nmDivXiWekTnwXvkwHrCoWOuj1SXe0TEo2TDo2PlwHratnKZfEbQrWvPrWuafUfbt3PJp2agg0v0zYX0zYSfgkvKp2frxX7mwHrlv3rsxn/yzIPgvHfduXWXe0XuyIDzzISsjVO1lVm0lFitjVPzzIPqxX7duna0lVncuHTLqGjvyIHeuXXxyYGZfUayk1iyk1e2lln1zYTEomO2llrbtnOafkjFpGSbfkfZtXLhvHfkv3nqxH3mwXujhU3KqWizlFilh06khk2fgkqsjlPHpWXJp2erjVOhg0yWe0SliE+XekShhEvAn2D///+gx8TWAAAARnRSTlMACVCTtsRl7Pv7+vxkBab7pZv5+ZlL/UnU/f3SJCVe+Fx39naA9/75XSMh0/3SSkia+pil/KRj7Pr662JPkrbP7OLQ0JFOijI1MwAAAAFiS0dEorDd34wAAAAJcEhZcwAACxMAAAsTAQCanBgAAAAHdElNRQfnAg0IDx2lsiuJAAACLElEQVRIx2NgGAXkAUYmZhZWPICFmYkRVQcbOwenmzse4MbFzc6DpIGXj8PD04sA8PbhF+CFaxEU8iWkAQT8hEVgOkTF/InR4eUVICYO1SIhCRMLDAoKDvFDVhUaEhwUFAjjSUlDdMiEhcOEItzdI6OiYxA6YqODIt3dI2DcuDBZsBY5eVTr4xMSYcyk5BRUOXkFsBZFJTQnp6alQxgZmVloUkrKYC0qqmji2WE5EEZuWB6alKoKdi35YQUQRkFYPpFaCouKIYzi6EDitJSUlsGY5RWVRGjJLyxNy4ZxqtIqqvOxaVELQwZFZdkIJVU1RSiSalAt6rUwUBdWG1CP6pT6gNqwOrgCdQyHNYR5YQFhDXj8MiK1IAeyN6aORiyBjByVTc0FqBoKWpqwRCVSgilOaY2OaUPw29qjOzqLvTAchpos47u6EZyYnngUSRwpuTe6D+6qaFQdOPNLRzOM1dzhRZyW+CZouHk3dWLXglFcFIflQhj9YWjJGlZcaKAVSvjyPrRQ0oQVKDAQHlYFYUwIm4gqExGmBSkutaVQJeomwViTJqPK6OhCy2Q9sQBk8cY0DxjTJw0lAQWK6cOKfgNhpKK7ZMpUeF3jPa28BCETamiEqJKM+X1gxvWXpoUjVIVPnwErw71nmpgiqiQGBjNzbgs3j1nus+fMndc+Cwm0T52/oNR9lsdCS24ra7Tq1cbWjpXV3sHRCb1idXZ0sGdltXNxRateRwHRAACYHutzk/2I5QAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyMy0wMi0xM1QwODoxNToyOSswMDowMEUnN7UAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjMtMDItMTNUMDg6MTU6MjkrMDA6MDA0eo8JAAAAKHRFWHRkYXRlOnRpbWVzdGFtcAAyMDIzLTAyLTEzVDA4OjE1OjI5KzAwOjAwY2+u1gAAAABJRU5ErkJggg=="></image>
              </svg>

              <!-- Contactless -->
              <svg version="1.1" class="contactless" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="20px" height="20px" viewBox="0 0 50 50">
                <image width="50" height="50" x="0" y="0" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAQAAAC0NkA6AAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAAmJLR0QA/4ePzL8AAAAJcEhZcwAACxMAAAsTAQCanBgAAAAHdElNRQfnAg0IEzgIwaKTAAADDklEQVRYw+1XS0iUURQ+f5qPyjQflGRFEEFK76koKGxRbWyVVLSOgsCgwjZBJJYuKogSIoOonUK4q3U0WVBWFPZYiIE6kuArG3VGzK/FfPeMM/MLt99/NuHdfPd888/57jn3nvsQWWj/VcMlvMMd5KRTogqx9iCdIjUUmcGR9ImUYowyP3xNGQJoRLVaZ2DaZf8kyjEJALhI28ELioyiwC+Rc3QZwRYyO/DH51hQgWm6DMIh10KmD4u9O16K49itVoPOAmcGAWWOepXIRScAoJZ2Frro8oN+EyTT6lWkkg6msZfMSR35QTJmjU0g15tIGSJ08ZZMJkHpNZgSkyXosS13TkJpZ62mPIJvOSzC1bp8vRhhCakEk7G9/o4gmZdbpsTcKu0m63FbnBP9Qrc15zbkbemfgNDtEOI8NO5L5O9VYyRYgmJayZ9nPaxZrSjW4+F6Uw9yQqIiIZwhp2huQTf6OIvCZyGM6gDJBZbyXifJXr7FZjGXsdxADxI7HUJFB6iWvsIhFpkoiIiGTJfjJfiCuJg2ZEspq9EHGVpYgzKqwJqSAOEwuJQ/pxPvE3cYltJCLdxBLiSKKIE5HxJKcTRNeadxfhDiuYw44zVs1dxKwRk/uCxIiQkxKBsSctRVAge9g1E15EHE6yRUaJecRxcWlukdRIbGFOSZCMWQA/iWauIP3slREHXPyliqBcrrD71AmzZ+rD1Mt2Yr8TZc/UR4/YtFnbijnHi3UrN9vKQ9rPaJf867ZiaqDB+czeKYmd3pNa6fuI75MiC0uXXSR5aEMf7s7a6r/PudVXkjFb/SsrCRfROk0Fx6+H1i9kkTGn/E1vEmt1m089fh+RKdQ5O+xNJPUicUIjO0Dm7HwvErEr0YxeibL1StSh37STafE4I7zcBdRq1DiOkdmlTJVnkQTBTS7X1FYyvfO4piaInKbDCDaT2anLudYXCRFsQBgAcIF2/Okwgvz5+Z4tsw118dzruvIvjhTB+HOuWy8UvovEH6beitBKxDyxm9MmISKCWrzB7bSlaqGlsf0FC0gMjzTg6GgAAAAldEVYdGRhdGU6Y3JlYXRlADIwMjMtMDItMTNUMDg6MTk6NTYrMDA6MDCjlq7LAAAAJXRFWHRkYXRlOm1vZGlmeQAyMDIzLTAyLTEzVDA4OjE5OjU2KzAwOjAw0ssWdwAAACh0RVh0ZGF0ZTp0aW1lc3RhbXAAMjAyMy0wMi0xM1QwODoxOTo1NiswMDowMIXeN6gAAAAASUVORK5CYII="></image>
              </svg>

              <!-- Balance / Card Number -->
              <p class="number font-mono tracking-wider">
                {{ getDisplayBalance(acc) | currency:getDisplayCurrency(acc):'symbol-narrow':'1.0-2' }}
              </p>

              <p class="valid_thru">VALID THRU</p>
              <p class="date_8264 font-mono">12/28</p>
              <p class="name tracking-wide truncate max-w-[140px]">{{ acc.name | uppercase }}</p>

              <!-- Currency switch button if multi-currency -->
              <div *ngIf="acc.currency !== userCurrency" class="currency-tag" (click)="toggleConversion(acc.id, $event)">
                {{ getDisplayCurrency(acc) }}
              </div>
            </div>

            <!-- BACK -->
            <div class="flip-card-back" [style.background]="getCardGradient(acc.color)">
              <div class="strip"></div>
              <div class="mstrip">
                <span class="text-[8px] text-slate-500 font-mono tracking-tighter pl-1">EXPENSE TRACKER</span>
              </div>
              <div class="sstrip">
                <p class="code font-mono">•••</p>
              </div>

              <!-- Tags / Info on back -->
              <div class="back-details">
                <div class="flex gap-1 flex-wrap justify-center mb-1">
                  <span *ngFor="let tag of acc.tags" class="text-[8px] uppercase tracking-wider bg-white/20 text-white px-1.5 py-0.5 rounded-full">
                    #{{ tag }}
                  </span>
                </div>
                <p class="text-[9px] text-white/70 font-semibold">{{ acc.currency }} • Натисніть для редагування</p>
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
      left: 18.6em;
      font-weight: 800;
      color: rgba(255, 255, 255, 0.9);
    }

    .logo {
      position: absolute;
      top: 6.8em;
      left: 11.7em;
    }

    .chip {
      position: absolute;
      top: 2.3em;
      left: 1.5em;
    }

    .contactless {
      position: absolute;
      top: 3.5em;
      left: 12.4em;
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

    .currency-tag {
      position: absolute;
      bottom: 1em;
      right: 1.2em;
      font-size: 0.45em;
      font-weight: 800;
      padding: 0.3em 0.8em;
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 999px;
      backdrop-filter: blur(4px);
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
export class AccountsListComponent {
  financeData = inject(FinanceDataService);
  accounts = this.financeData.accounts;
  convertedAccountIds = signal<Set<string>>(new Set());

  @Output() accountClicked = new EventEmitter<AccountBalance>();
  @Output() addAccountClicked = new EventEmitter<void>();

  get userCurrency() {
    return this.financeData.userSettings().currency;
  }

  onAccountClick(acc: AccountBalance) {
    this.accountClicked.emit(acc);
  }

  toggleConversion(accId: string, event: Event) {
    event.stopPropagation();
    const current = new Set(this.convertedAccountIds());
    if (current.has(accId)) {
      current.delete(accId);
    } else {
      current.add(accId);
    }
    this.convertedAccountIds.set(current);
  }

  getDisplayBalance(acc: AccountBalance) {
    if (this.convertedAccountIds().has(acc.id)) {
      const rate = this.financeData.getExchangeRate(acc.currency, this.userCurrency);
      return acc.balance * rate;
    }
    return acc.balance;
  }

  getDisplayCurrency(acc: AccountBalance) {
    return this.convertedAccountIds().has(acc.id) ? this.userCurrency : acc.currency;
  }

  getCardBrand(acc: AccountBalance): string {
    const name = (acc.name || '').toLowerCase();
    if (name.includes('visa')) return 'VISA';
    if (name.includes('mono')) return 'MONOBANK';
    if (name.includes('privat')) return 'PRIVATBANK';
    return 'MASTERCARD';
  }

  getCardGradient(color?: string): string {
    const base = color || '#171717';
    return `linear-gradient(135deg, ${base} 0%, #0a0a0a 100%)`;
  }
}

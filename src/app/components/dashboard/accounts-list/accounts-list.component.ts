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
          <p class="text-[11px] text-slate-400 font-medium">Торкніться картки для деталей</p>
        </div>
        <button (click)="addAccountClicked.emit()" class="w-9 h-9 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-black hover:text-white transition-all active:scale-95 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center">
        <div *ngFor="let acc of accounts()" class="flip-card cursor-pointer" (click)="onAccountClick(acc)">
          <div class="flip-card-inner">
            <!-- FRONT -->
            <div class="flip-card-front p-4 flex flex-col justify-between text-left" [style.background]="getCardGradient(acc.color)">
              <!-- Top Row: Chip + Brand & Contactless -->
              <div class="flex items-center justify-between w-full">
                <!-- Clean Vector Gold EMV Chip -->
                <svg class="w-8 h-6 shrink-0" viewBox="0 0 36 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="0.5" y="0.5" width="35" height="25" rx="4.5" fill="url(#chipGrad)" stroke="#d4af37" stroke-opacity="0.6"/>
                  <path d="M0.5 9.5H11.5M24.5 9.5H35.5M0.5 16.5H11.5M24.5 16.5H35.5M11.5 0.5V25.5M24.5 0.5V25.5M11.5 13H24.5" stroke="#8a6d1c" stroke-opacity="0.55" stroke-width="1"/>
                  <defs>
                    <linearGradient id="chipGrad" x1="0" y1="0" x2="36" y2="26" gradientUnits="userSpaceOnUse">
                      <stop stop-color="#f7e08a"/>
                      <stop offset="0.5" stop-color="#e5b94c"/>
                      <stop offset="1" stop-color="#b88921"/>
                    </linearGradient>
                  </defs>
                </svg>

                <div class="flex items-center gap-2">
                  <!-- Clean Vector Contactless Icon -->
                  <svg class="w-4 h-4 text-white/75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12.55a11 11 0 0 1 0-1.1"/>
                    <path d="M8.5 14.95a7 7 0 0 1 0-5.9"/>
                    <path d="M12 17.5a11 11 0 0 1 0-11"/>
                    <path d="M15.5 19.8a15 15 0 0 1 0-15.6"/>
                  </svg>
                  <span class="text-[9px] font-extrabold tracking-[0.2em] text-white/90 uppercase">{{ getCardBrand(acc) }}</span>
                </div>
              </div>

              <!-- Middle Row: Balance -->
              <div class="my-auto pt-1">
                <p class="font-mono text-lg font-extrabold tracking-wide text-white drop-shadow-sm truncate">
                  {{ getDisplayBalance(acc) | currency:getDisplayCurrency(acc):'symbol-narrow':'1.0-2' }}
                </p>
              </div>

              <!-- Bottom Row: Name, Valid Thru & Network Logo -->
              <div class="flex items-end justify-between w-full gap-2">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 text-white/60 mb-0.5">
                    <span class="text-[7px] font-bold uppercase tracking-wider leading-none">VALID<br>THRU</span>
                    <span class="font-mono text-[10px] font-bold text-white/85">12/28</span>
                  </div>
                  <p class="text-[10px] font-bold tracking-wider text-white/90 truncate uppercase">{{ acc.name }}</p>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <button *ngIf="acc.currency !== userCurrency" type="button"
                    class="text-[9px] font-extrabold px-2 py-0.5 bg-white/20 border border-white/30 rounded-full backdrop-blur-sm text-white hover:bg-white/30 transition-colors"
                    (click)="toggleConversion(acc.id, $event)">
                    {{ getDisplayCurrency(acc) }}
                  </button>
                  <!-- Mastercard Circles Logo -->
                  <svg class="w-8 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                    <path fill="#ff9800" d="M32 10A14 14 0 1 0 32 38A14 14 0 1 0 32 10Z"></path>
                    <path fill="#d50000" d="M16 10A14 14 0 1 0 16 38A14 14 0 1 0 16 10Z"></path>
                    <path fill="#ff3d00" d="M18,24c0,4.755,2.376,8.95,6,11.48c3.624-2.53,6-6.725,6-11.48s-2.376-8.95-6-11.48 C20.376,15.05,18,19.245,18,24z"></path>
                  </svg>
                </div>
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

import { Component, inject, signal, computed, effect } from '@angular/core';
import { FinanceDataService } from '../../../services/finance-data.service';
import { CommonModule } from '@angular/common';
import { formatCompactAmount, getNiceTicks } from '../../../utils/chart-utils';

@Component({
  selector: 'app-growth-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-container flex flex-col h-full bg-white/80 backdrop-blur-xl border border-white/40 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
      <!-- Background Glow -->
      <div class="absolute -right-20 -top-20 w-64 h-64 bg-emerald-100/30 rounded-full blur-[80px] pointer-events-none"></div>

      <div class="flex justify-between items-start mb-4 relative z-10">
        <div>
          <h3 class="text-xl font-black text-slate-800 tracking-tight">Динаміка фінансів</h3>

          <div class="flex items-center gap-4 mt-2 mb-3">
            <div class="flex items-center gap-2">
              <span class="flex items-center gap-1 text-[10px] text-slate-500 uppercase font-black tracking-widest">
                <div class="w-3 h-3 rounded-md bg-emerald-500 shadow-sm shadow-emerald-200"></div> Дохід
              </span>
              <span class="flex items-center gap-1 text-[10px] text-slate-500 uppercase font-black tracking-widest ml-1">
                <div class="w-3 h-3 rounded-md bg-rose-500 shadow-sm shadow-rose-200"></div> Витрати
              </span>
            </div>
          </div>

          <!-- Month Toggle -->
          <div class="inline-flex bg-slate-100/80 p-1 rounded-2xl shadow-inner ring-1 ring-black/5">
            <button *ngFor="let option of periodOptions"
                    (click)="selectPeriod(option)"
                    class="px-3.5 py-1.5 rounded-xl text-[11px] font-black tracking-wide transition-all duration-300"
                    [ngClass]="selectedPeriod() === option ? 'bg-white text-black shadow-md scale-105' : 'text-slate-500 hover:text-slate-800'">
              {{ option === 12 ? 'Рік' : option + ' міс.' }}
            </button>
          </div>
        </div>

        <div class="text-right">
          <div class="text-[10px] text-slate-400 font-black tracking-widest uppercase mb-1">Чистий ріст</div>
          <div class="text-2xl md:text-3xl font-black leading-tight flex items-center justify-end"
               [ngClass]="growthValue() >= 0 ? 'text-emerald-500' : 'text-rose-500'">
            <i class="fa-solid mr-1.5 text-lg md:text-xl" [ngClass]="growthValue() >= 0 ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'"></i>
            {{ growthValue() > 0 ? '+' : '' }}{{ growthValue() | number:'1.0-1' }}%
          </div>
          <p class="text-[10px] text-slate-400 font-bold">vs минулий місяць</p>
        </div>
      </div>

      <!-- Selected Month Detail Bar (Tap-friendly) -->
      <div *ngIf="selectedMonth() as sm"
           class="mb-3 px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs relative z-10">
        <span class="font-black text-slate-800 uppercase tracking-wider text-[11px]">{{ sm.label }}</span>
        <div class="flex items-center gap-3 font-bold">
          <span class="text-emerald-600">+{{ sm.income | number:'1.0-0' }} {{ userCurrencySymbol() }}</span>
          <span class="text-rose-600">-{{ sm.expense | number:'1.0-0' }} {{ userCurrencySymbol() }}</span>
          <span class="px-2 py-0.5 rounded-lg text-[11px] font-black"
                [ngClass]="sm.net >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'">
            {{ sm.net >= 0 ? '+' : '' }}{{ sm.net | number:'1.0-0' }} {{ userCurrencySymbol() }}
          </span>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!hasData()" class="flex-1 flex flex-col items-center justify-center py-12 text-center">
        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
          <i class="fa-solid fa-chart-column text-xl"></i>
        </div>
        <p class="text-xs font-bold text-slate-500">Немає даних за вибраний період</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Додайте дохід або витрату, щоб побачити динаміку</p>
      </div>

      <!-- Chart Area with Y-Axis -->
      <div *ngIf="hasData()"
           role="img"
           [attr.aria-label]="'Графік динаміки фінансів за ' + selectedPeriod() + ' місяців'"
           class="relative h-48 md:h-60 mt-2 w-full flex gap-2 pr-2">

        <!-- Y-Axis Labels -->
        <div class="flex flex-col-reverse justify-between pb-8 text-[9px] font-bold text-slate-400 text-right w-9 shrink-0 select-none">
          <span *ngFor="let tick of yTicks()">{{ formatTick(tick) }}</span>
        </div>

        <!-- Bars + Grid -->
        <div class="relative flex-1 h-full">
          <!-- Grid horizontal lines -->
          <div class="absolute inset-x-0 top-0 bottom-8 flex flex-col justify-between pointer-events-none opacity-60">
            <div *ngFor="let tick of yTicks()" class="w-full h-px border-t border-dashed border-slate-200"></div>
          </div>

          <div class="flex items-end gap-1 md:gap-2.5 h-full relative z-10">
            <div *ngFor="let month of history(); let i = index; let last = last; trackBy: trackByMonth"
                 (click)="selectedIndex.set(i)"
                 class="flex flex-col items-center flex-1 h-full min-w-0 cursor-pointer group">

              <!-- Bar Stack -->
              <div class="flex-1 w-full flex items-end justify-center gap-0.5 md:gap-1 relative py-2 rounded-xl transition-colors"
                   [ngClass]="activeIndex() === i ? 'bg-slate-100/80' : 'hover:bg-slate-50/60'">

                <!-- Income Bar -->
                <div class="w-[34%] md:w-4 rounded-t-[4px] rounded-b-sm bg-gradient-to-b from-emerald-400 to-emerald-600 transition-all duration-700 ease-out shadow-sm"
                     [style.height.%]="getBarHeight(month.income)"
                     [style.min-height.px]="month.income > 0 ? 5 : 0">
                </div>

                <!-- Expense Bar -->
                <div class="w-[34%] md:w-4 rounded-t-[4px] rounded-b-sm bg-gradient-to-b from-rose-400 to-rose-600 transition-all duration-700 ease-out shadow-sm"
                     [style.height.%]="getBarHeight(month.expense)"
                     [style.min-height.px]="month.expense > 0 ? 5 : 0">
                </div>
              </div>

              <!-- Month Label -->
              <div class="h-8 flex items-center justify-center w-full overflow-hidden">
                <span class="text-[8px] md:text-[9px] font-black uppercase tracking-tighter truncate"
                      [ngClass]="[activeIndex() === i ? 'text-slate-900' : 'text-slate-400', (history().length > 6 && !last && i % 2 !== 0) ? 'hidden sm:inline' : '']">
                  {{ month.label }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }
  `]
})
export class GrowthChartComponent {
  private financeData = inject(FinanceDataService);

  periodOptions = [3, 6, 12];
  selectedPeriod = signal(Number(localStorage.getItem('chart_period')) || 12);
  selectedIndex = signal<number | null>(null);

  constructor() {
    effect(() => {
      localStorage.setItem('chart_period', this.selectedPeriod().toString());
    });
  }

  userCurrencySymbol = computed(() =>
    this.financeData.getCurrencySymbol(this.financeData.userSettings().currency)
  );

  history = computed(() => {
    return this.financeData.getFinancialHistory(this.selectedPeriod());
  });

  hasData = computed(() => this.history().some(m => m.income > 0 || m.expense > 0));

  activeIndex = computed(() => {
    const idx = this.selectedIndex();
    const len = this.history().length;
    if (idx !== null && idx >= 0 && idx < len) return idx;
    return len > 0 ? len - 1 : null;
  });

  selectedMonth = computed(() => {
    const idx = this.activeIndex();
    return idx !== null ? this.history()[idx] : null;
  });

  growthValue = computed(() => {
    return this.financeData.getNetGrowthPercentage() || 0;
  });

  yTicks = computed(() => {
    const h = this.history();
    const peak = Math.max(...h.map(m => Math.max(m.income, m.expense)), 100);
    return getNiceTicks(peak, 4);
  });

  private maxVal = computed(() => {
    const ticks = this.yTicks();
    return ticks[ticks.length - 1] || 100;
  });

  selectPeriod(option: number) {
    this.selectedPeriod.set(option);
    this.selectedIndex.set(null);
  }

  formatTick(val: number): string {
    return formatCompactAmount(val);
  }

  trackByMonth(index: number, item: any): string {
    return item.label || index.toString();
  }

  getBarHeight(val: number): number {
    const mv = this.maxVal();
    if (mv === 0 || isNaN(mv)) return 0;
    const h = (val / mv) * 100;
    return Math.min(100, Math.max(0, h));
  }
}

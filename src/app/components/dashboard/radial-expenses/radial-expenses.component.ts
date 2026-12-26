import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FinanceDataService } from '../../../services/finance-data.service';

interface CategoryScore {
  category: string;
  amount: number;
  color: string;
  percentage: number;
  startAngle: number;
  endAngle: number;
}

@Component({
  selector: 'app-radial-expenses',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card-container flex flex-col h-full bg-white/80 backdrop-blur-xl border border-white/40 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
      <!-- Background Glow -->
      <div class="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-100/30 rounded-full blur-[80px] pointer-events-none"></div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 relative z-10">
        <div>
          <h3 class="text-xl font-black text-slate-800 tracking-tight">Розподіл витрат</h3>
          <p class="text-[10px] text-slate-400 font-black tracking-widest uppercase mt-0.5">{{ periodLabel() }}</p>
        </div>

        <!-- Period Switcher -->
        <div class="inline-flex bg-slate-100/90 p-1 rounded-xl self-start sm:self-auto">
          <button (click)="selectRange('current')"
                  class="px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
                  [ngClass]="range() === 'current' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'">
            Цей міс.
          </button>
          <button (click)="selectRange('previous')"
                  class="px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
                  [ngClass]="range() === 'previous' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'">
            Минулий
          </button>
          <button (click)="selectRange('3months')"
                  class="px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
                  [ngClass]="range() === '3months' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'">
            3 міс.
          </button>
        </div>
      </div>

      <div class="flex flex-col md:flex-row items-center gap-6 md:gap-8 relative z-10">
        <!-- SVG Donut Chart -->
        <div class="relative w-44 h-44 flex-shrink-0"
             role="img"
             [attr.aria-label]="'Розподіл витрат: всього ' + (totalExpenses() | number:'1.0-0') + ' ' + userCurrencySymbol()">
          <svg viewBox="0 0 100 100" class="w-full h-full -rotate-90">
            <!-- Background track -->
            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" stroke-width="12" />

            <!-- Category Segments -->
            <circle *ngFor="let seg of segments(); trackBy: trackByCategory"
                    cx="50" cy="50" r="40"
                    fill="transparent"
                    [attr.stroke]="seg.color"
                    [attr.stroke-width]="selectedCategory() === seg.category ? 15 : 12"
                    [attr.stroke-linecap]="segments().length === 1 ? 'round' : 'butt'"
                    [attr.stroke-dasharray]="getDashArray(seg.percentage)"
                    [attr.stroke-dashoffset]="getDashOffset(seg.startAngle)"
                    [attr.opacity]="selectedCategory() && selectedCategory() !== seg.category ? 0.35 : 1"
                    (click)="toggleCategory(seg.category)"
                    class="transition-all duration-300 ease-out cursor-pointer" />
          </svg>

          <!-- Center Text -->
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
            <ng-container *ngIf="activeSegment() as active; else totalView">
              <span class="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate max-w-[90px]">{{ active.category }}</span>
              <span class="text-base font-black text-slate-900 leading-tight">{{ active.amount | number:'1.0-0' }} {{ userCurrencySymbol() }}</span>
              <span class="text-[10px] font-bold text-indigo-600">{{ active.percentage | number:'1.0-0' }}%</span>
            </ng-container>
            <ng-template #totalView>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Всього</span>
              <span class="text-lg font-black text-slate-800">{{ totalExpenses() | number:'1.0-0' }}</span>
              <span class="text-[10px] font-black text-slate-500">{{ userCurrencySymbol() }}</span>
            </ng-template>
          </div>
        </div>

        <!-- Legend -->
        <div class="flex-1 w-full space-y-2">
          <button *ngFor="let seg of visibleSegments(); trackBy: trackByCategory"
                  type="button"
                  (click)="toggleCategory(seg.category)"
                  class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all text-left"
                  [ngClass]="selectedCategory() === seg.category ? 'bg-slate-100 ring-1 ring-slate-200' : 'hover:bg-slate-50'">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-3 h-3 rounded-full shrink-0" [style.background-color]="seg.color"></div>
              <span class="text-xs sm:text-sm font-bold text-slate-700 truncate">{{ seg.category }}</span>
            </div>
            <div class="text-right shrink-0 ml-2">
              <span class="text-xs font-black text-slate-900 block">{{ seg.amount | number:'1.0-0' }} {{ userCurrencySymbol() }}</span>
              <span class="text-[9px] font-bold text-slate-400 uppercase">{{ seg.percentage | number:'1.0-0' }}%</span>
            </div>
          </button>

          <div *ngIf="segments().length > 5" class="pt-1 text-center">
            <button type="button"
                    (click)="showAllCategories.set(!showAllCategories())"
                    class="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
              {{ showAllCategories() ? 'Згорнути' : 'Усі категорії (' + segments().length + ')' }}
            </button>
          </div>

          <div *ngIf="segments().length === 0" class="flex flex-col items-center justify-center py-8 text-center">
             <div class="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-2">
                <i class="fa-solid fa-folder-open text-xl"></i>
             </div>
             <p class="text-xs font-bold text-slate-400">Немає витрат за цей період</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    svg circle {
      transition: stroke-dasharray 0.6s ease-out, stroke-dashoffset 0.6s ease-out, stroke-width 0.2s ease, opacity 0.2s ease;
    }
  `]
})
export class RadialExpensesComponent {
  private financeData = inject(FinanceDataService);

  range = signal<'current' | 'previous' | '3months'>('current');
  selectedCategory = signal<string | null>(null);
  showAllCategories = signal(false);

  userCurrency = computed(() => this.financeData.userSettings().currency);
  userCurrencySymbol = computed(() => this.financeData.getCurrencySymbol(this.userCurrency()));

  periodLabel = computed(() => {
    switch (this.range()) {
      case 'previous': return 'за минулий місяць';
      case '3months': return 'за останні 3 місяці';
      default: return 'за поточний місяць';
    }
  });

  private filteredExpenses = computed(() => {
    const now = new Date();
    const r = this.range();

    return this.financeData.transactions().filter(t => {
      if (t.type !== 'expense') return false;
      const d = t.date;
      if (r === 'current') {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      if (r === 'previous') {
        const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return d.getMonth() === prev.getMonth() && d.getFullYear() === prev.getFullYear();
      }
      const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      return d >= threeMonthsAgo;
    });
  });

  totalExpenses = computed(() => {
    const rate = this.financeData.getExchangeRate('UAH', this.userCurrency());
    return this.filteredExpenses().reduce((s, t) => s + (t.amountUah || 0) * rate, 0);
  });

  segments = computed(() => {
    const txs = this.filteredExpenses();
    const grouped: Record<string, number> = {};
    const rate = this.financeData.getExchangeRate('UAH', this.userCurrency());

    txs.forEach(t => {
      const cat = t.category || 'Інше';
      const amt = (t.amountUah || 0) * rate;
      grouped[cat] = (grouped[cat] || 0) + amt;
    });

    const total = Object.values(grouped).reduce((s, a) => s + a, 0);
    if (total === 0) return [];

    const sorted = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#06b6d4', '#475569'];

    let currentAngle = 0;
    return sorted.map(([cat, amt], i) => {
      const percentage = (amt / total) * 100;
      const seg = {
        category: cat,
        amount: amt,
        color: colors[i % colors.length],
        percentage,
        startAngle: currentAngle,
        endAngle: currentAngle + percentage
      };
      currentAngle += percentage;
      return seg;
    });
  });

  visibleSegments = computed(() =>
    this.showAllCategories() ? this.segments() : this.segments().slice(0, 5)
  );

  activeSegment = computed(() => {
    const cat = this.selectedCategory();
    if (!cat) return null;
    return this.segments().find(s => s.category === cat) || null;
  });

  selectRange(r: 'current' | 'previous' | '3months') {
    this.range.set(r);
    this.selectedCategory.set(null);
  }

  toggleCategory(category: string) {
    this.selectedCategory.set(this.selectedCategory() === category ? null : category);
  }

  trackByCategory(index: number, item: CategoryScore): string {
    return item.category;
  }

  getDashArray(percentage: number): string {
    const circumference = 2 * Math.PI * 40;
    const value = (percentage / 100) * circumference;
    return `${value} ${circumference}`;
  }

  getDashOffset(startAngle: number): number {
    const circumference = 2 * Math.PI * 40;
    return -(startAngle / 100) * circumference;
  }
}

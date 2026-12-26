import { Component, inject, computed } from '@angular/core';
import { FinanceDataService } from '../../../services/finance-data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-income-visualizer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="visualizer-container animate-fade-in flex flex-col justify-between h-full">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3 class="text-xl font-black text-slate-800 tracking-tight">Візуалізація бюджету</h3>
          <p class="text-xs text-slate-500 font-medium mt-0.5">Виконання плану доходів та витрат за місяць</p>
        </div>
        <div class="flex items-center gap-2 px-3.5 py-2 bg-slate-100 rounded-2xl border border-slate-200/80 self-start sm:self-auto">
          <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ціль (плани):</span>
          <span class="text-sm font-black text-slate-900">{{ planTotal() | number:'1.0-0' }} {{ userCurrencySymbol() }}</span>
        </div>
      </div>

      <!-- Income Progress Bar -->
      <div class="space-y-3">
        <div class="flex items-end justify-between gap-2">
          <div>
            <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Здобутий дохід</span>
            <span class="text-2xl font-black text-slate-900">
              {{ actualIncome() | number:'1.0-0' }} {{ userCurrencySymbol() }}
            </span>
          </div>
          <div class="text-right">
            <span class="text-2xl font-black text-emerald-600">{{ incomePercentage() | number:'1.0-0' }}%</span>
          </div>
        </div>

        <!-- Single Clear Progress Bar with 50% marker -->
        <div class="relative h-6 w-full bg-slate-200/90 rounded-full overflow-hidden shadow-inner border border-slate-300/60">
          <!-- 50% Tick Mark -->
          <div class="absolute left-1/2 top-0 bottom-0 w-px bg-slate-400/50 z-10 pointer-events-none"></div>

          <!-- Income Fill -->
          <div
            class="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-700 ease-out"
            [style.width.%]="clampedIncomePercentage()">
          </div>
        </div>

        <!-- Minimal Reference Ticks -->
        <div class="flex justify-between text-[11px] font-bold text-slate-500 px-0.5">
          <span>0 {{ userCurrencySymbol() }}</span>
          <span>50% ({{ (planTotal() / 2) | number:'1.0-0' }} {{ userCurrencySymbol() }})</span>
          <span>{{ planTotal() | number:'1.0-0' }} {{ userCurrencySymbol() }}</span>
        </div>

        <!-- Surplus Badge -->
        <div *ngIf="surplus() > 0" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mt-2">
          <span>🔥 +{{ surplus() | number:'1.0-0' }} {{ userCurrencySymbol() }} понад план</span>
        </div>
      </div>

      <!-- Expenses Comparison Bar -->
      <div class="mt-6 pt-5 border-t border-slate-100 space-y-2">
        <div class="flex items-center justify-between text-xs font-bold">
          <span class="text-slate-600 uppercase tracking-wider text-[10px]">Витрати за місяць</span>
          <span class="font-black" [ngClass]="isOverIncome() ? 'text-rose-600' : 'text-slate-900'">
            {{ actualExpenses() | number:'1.0-0' }} {{ userCurrencySymbol() }}
            <span class="text-slate-400 font-semibold">({{ expensePercentage() | number:'1.0-0' }}% від цілі)</span>
          </span>
        </div>
        <div class="h-3 w-full bg-slate-200/80 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-700 ease-out"
            [ngClass]="isOverIncome() ? 'bg-rose-500' : 'bg-amber-500'"
            [style.width.%]="clampedExpensePercentage()">
          </div>
        </div>
        <div *ngIf="projectedExpenses() > 0" class="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>Прогноз до кінця місяця (за темпом):</span>
          <span class="font-bold text-slate-700">~{{ projectedExpenses() | number:'1.0-0' }} {{ userCurrencySymbol() }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .visualizer-container {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-radius: 1.5rem;
      padding: 1.5rem;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
      border: 1px solid rgba(226, 232, 240, 0.8);
    }
  `]
})
export class IncomeVisualizerComponent {
  financeData = inject(FinanceDataService);

  userCurrencySymbol = computed(() =>
    this.financeData.getCurrencySymbol(this.financeData.userSettings().currency)
  );

  planTotal = computed(() => this.financeData.getEffectiveMonthlyIncomeGoal());

  actualIncome = computed(() => this.financeData.getMonthlyIncomeFactTotal());

  actualExpenses = computed(() => this.financeData.getTotalExpensesThisMonth());

  incomePercentage = computed(() => {
    const goal = this.planTotal();
    return goal > 0 ? (this.actualIncome() / goal) * 100 : 0;
  });

  clampedIncomePercentage = computed(() => Math.min(100, Math.max(0, this.incomePercentage())));

  expensePercentage = computed(() => {
    const goal = this.planTotal();
    return goal > 0 ? (this.actualExpenses() / goal) * 100 : 0;
  });

  clampedExpensePercentage = computed(() => Math.min(100, Math.max(0, this.expensePercentage())));

  isOverIncome = computed(() => this.actualExpenses() > this.actualIncome() && this.actualExpenses() > 0);

  projectedExpenses = computed(() => {
    const spent = this.actualExpenses();
    if (spent <= 0) return 0;
    const now = new Date();
    const dayOfMonth = Math.max(1, now.getDate());
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return (spent / dayOfMonth) * daysInMonth;
  });

  surplus = computed(() => Math.max(0, this.actualIncome() - this.planTotal()));
}

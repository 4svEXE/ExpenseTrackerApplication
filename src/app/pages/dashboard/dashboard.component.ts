import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { FinancialAssistantComponent } from '../../components/dashboard/financial-assistant/financial-assistant.component';
import { TransactionsTableComponent } from '../../components/dashboard/transactions-table/transactions-table.component';
import { GamificationBannerComponent } from '../../components/dashboard/gamification-banner/gamification-banner.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FinancialAssistantComponent,
    TransactionsTableComponent,
    GamificationBannerComponent
  ],
  template: `
    <div class="dashboard-wrapper min-h-screen bg-slate-50/50 p-3 md:p-8 pt-16 md:pt-20 pb-28 font-sans">
      <div class="max-w-[1200px] mx-auto space-y-4 md:space-y-6">
        
        <!-- Primary Focus: Balance & Monthly Goal Progress -->
        <app-financial-assistant class="block"></app-financial-assistant>

        <!-- Quick Navigation Links (Analytics & Wallets) -->
        <div class="grid grid-cols-2 gap-3">
          <a routerLink="/analytics"
             class="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all active:scale-[0.99]">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <i class="fa-solid fa-chart-line text-sm"></i>
              </div>
              <span class="text-xs font-bold text-slate-800">Аналітика</span>
            </div>
            <i class="fa-solid fa-chevron-right text-[10px] text-slate-400"></i>
          </a>

          <a routerLink="/wallets"
             class="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all active:scale-[0.99]">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <i class="fa-solid fa-wallet text-sm"></i>
              </div>
              <span class="text-xs font-bold text-slate-800">Гаманці та Плани</span>
            </div>
            <i class="fa-solid fa-chevron-right text-[10px] text-slate-400"></i>
          </a>
        </div>

        <!-- Recent Transactions -->
        <app-transactions-table class="block"></app-transactions-table>

        <!-- Gamification Event (placed below primary tasks) -->
        <app-gamification-banner></app-gamification-banner>

      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class DashboardComponent {}

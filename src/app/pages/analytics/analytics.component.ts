import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrowthChartComponent } from '../../components/dashboard/growth-chart/growth-chart.component';
import { IncomeVisualizerComponent } from '../../components/dashboard/income-visualizer/income-visualizer.component';
import { RadialExpensesComponent } from '../../components/dashboard/radial-expenses/radial-expenses.component';
import { MonthAnalyticsComponent } from '../../components/dashboard/month-analytics/month-analytics.component';
import { MonthPlanComponent } from '../../components/dashboard/month-plan/month-plan.component';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [
    CommonModule,
    GrowthChartComponent,
    IncomeVisualizerComponent,
    RadialExpensesComponent,
    MonthAnalyticsComponent,
    MonthPlanComponent
  ],
  template: `
    <div class="analytics-wrapper min-h-screen bg-slate-50/50 p-3 md:p-8 pt-16 md:pt-20 pb-28 font-sans">
      <div class="max-w-[1400px] mx-auto space-y-5 md:space-y-8">
        <div class="flex items-center gap-3">
          <h2 class="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
              <i class="fa-solid fa-chart-pie"></i>
            </div>
            Аналітика та Плани
          </h2>
        </div>

        <!-- Top Charts -->
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
          <app-growth-chart class="block h-full"></app-growth-chart>
          <app-income-visualizer class="block h-full"></app-income-visualizer>
        </div>

        <!-- Radial Expenses & Monthly Summary -->
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6">
          <div class="xl:col-span-1">
            <app-radial-expenses class="block h-full"></app-radial-expenses>
          </div>
          <div class="xl:col-span-2 bg-white rounded-3xl p-4 md:p-6 shadow-sm border border-slate-100">
            <app-month-analytics></app-month-analytics>
          </div>
        </div>

        <!-- Monthly Plans -->
        <section class="p-4 md:p-6 bg-white rounded-3xl shadow-sm border border-slate-100">
          <app-month-plan></app-month-plan>
        </section>
      </div>
    </div>
  `
})
export class AnalyticsComponent {}


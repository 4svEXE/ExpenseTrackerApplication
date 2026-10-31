import { Component, inject } from '@angular/core';
import { AmountService } from '../../../services/amount.service';
import { FinanceDataService } from '../../../services/finance-data.service';
import { map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GamificationService } from '../../../services/gamification.service';

import { AuthService } from '../../../services/auth.service';
import { AuthModalComponent } from '../../ui/auth-modal/auth-modal.component';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule, AuthModalComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  totalIncome$!: Observable<number>;
  totalExpense$!: Observable<number>;

  financeData = inject(FinanceDataService);
  gamificationService = inject(GamificationService);
  authService = inject(AuthService);

  showAuthModal = false;

  constructor(private amountService: AmountService) {
    this.totalIncome$ = this.amountService.amount$.pipe(map(amounts => amounts.totalIncome));
    this.totalExpense$ = this.amountService.amount$.pipe(map(amounts => amounts.totalExpense));
  }

  get totalBalance() {
    return this.financeData.totalBalance();
  }

  get userCurrency() {
    return this.financeData.userSettings().currency;
  }

  openGamificationInfo() {
    this.gamificationService.toggleInfoModal();
  }
}

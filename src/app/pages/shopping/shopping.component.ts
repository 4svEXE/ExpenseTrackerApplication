import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShoppingService, ShoppingStore, ShoppingItem } from '../../services/shopping.service';
import { FinanceDataService } from '../../services/finance-data.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-shopping',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="shopping-wrapper min-h-screen bg-slate-50/50 p-3 md:p-8 font-sans pb-32 pt-8">
      <div class="max-w-[1000px] mx-auto space-y-6">
        
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center shadow-sm">
              <i class="fa-solid fa-cart-shopping text-xl"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-2xl font-black text-slate-900 tracking-tight">Список покупок</h2>
                <span *ngIf="shoppingService.isSyncing()" class="text-[9px] font-bold uppercase text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                  <i class="fa-solid fa-arrows-rotate fa-spin"></i> Синхр.
                </span>
              </div>
              <p class="text-xs text-slate-400 font-bold">Спільні покупки з DevOS (Firebase)</p>
            </div>
          </div>

          <!-- Quick Stats -->
          <div class="flex items-center gap-3 self-start sm:self-auto text-xs">
            <div class="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center gap-2">
              <span class="text-[10px] font-bold uppercase text-slate-400">Куплено:</span>
              <span class="font-mono font-bold text-emerald-600">{{ boughtCount() }} / {{ totalCount() }}</span>
            </div>
            <div *ngIf="totalEstimated() > 0" class="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center gap-2">
              <span class="text-[10px] font-bold uppercase text-slate-400">Сума:</span>
              <span class="font-mono font-bold text-slate-800">{{ totalEstimated() | number:'1.0-0' }} ₴</span>
            </div>
          </div>
        </div>

        <!-- Stores Filter -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button *ngFor="let store of shoppingService.stores()"
                  (click)="activeStoreId.set(store.id)"
                  class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 shadow-sm"
                  [ngClass]="activeStoreId() === store.id ? 'bg-black text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-black'">
            <span class="w-2.5 h-2.5 rounded-full" [style.backgroundColor]="store.color || '#10b981'"></span>
            <span>{{ store.name }}</span>
          </button>

          <button (click)="isAddingStore = true"
                  class="px-3 py-2 rounded-xl text-xs font-bold bg-white border border-dashed border-slate-300 text-slate-500 hover:text-black transition-colors shrink-0 flex items-center gap-1.5">
            <i class="fa-solid fa-plus text-[10px]"></i>
            <span>Магазин</span>
          </button>
        </div>

        <!-- Inline Add Store -->
        <div *ngIf="isAddingStore" class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-2 shadow-sm animate-in fade-in">
          <i class="fa-solid fa-store text-slate-400 ml-2"></i>
          <input type="text" [(ngModel)]="newStoreName" placeholder="Назва магазину (наприклад: Сільпо)..."
                 class="flex-1 text-xs font-bold outline-none text-slate-800">
          <button (click)="createStore()" class="px-3 py-1.5 bg-black text-white text-[11px] font-bold rounded-xl active:scale-95">
            Додати
          </button>
          <button (click)="isAddingStore = false" class="p-2 text-slate-400 hover:text-black">
            <i class="fa-solid fa-times"></i>
          </button>
        </div>

        <!-- Quick Add Item Bar -->
        <div class="p-2.5 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-wrap sm:flex-nowrap items-center gap-2">
          <input type="text" [(ngModel)]="newItemName" (keyup.enter)="addItem()"
                 placeholder="Що потрібно купити? (наприклад: Сир, Кава, Хліб)..."
                 class="flex-1 min-w-[180px] pl-3 py-2 text-sm font-bold bg-transparent outline-none text-slate-800 placeholder:text-slate-300">

          <div class="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-between sm:justify-end">
            <input type="number" [(ngModel)]="newItemPrice" placeholder="Ціна (₴)"
                   class="w-20 px-2 py-2 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl text-center outline-none">

            <select [(ngModel)]="selectedStoreForAdd"
                    class="text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-700 outline-none">
              <option value="all">Авто магазин</option>
              <option *ngFor="let s of nonAllStores()" [value]="s.id">{{ s.name }}</option>
            </select>

            <button (click)="addItem()" [disabled]="!newItemName.trim()"
                    class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md shadow-emerald-600/20 active:scale-95 flex items-center gap-1.5 shrink-0">
              <i class="fa-solid fa-plus"></i>
              <span class="hidden sm:inline">Додати</span>
            </button>
          </div>
        </div>

        <!-- Controls / Search -->
        <div class="flex items-center justify-between gap-3 text-xs">
          <div class="relative flex-1 max-w-xs">
            <i class="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input type="text" [(ngModel)]="searchQuery" placeholder="Пошук у покупках..."
                   class="w-full pl-8 pr-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-800 outline-none">
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button (click)="showBought.set(!showBought())"
                    class="px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 bg-white border-slate-200 text-slate-600 hover:border-black transition-colors">
              <i class="fa-solid" [ngClass]="showBought() ? 'fa-eye' : 'fa-eye-slash'"></i>
              <span>{{ showBought() ? 'Приховати куплені' : 'Показати всі' }}</span>
            </button>

            <button *ngIf="boughtCount() > 0" (click)="shoppingService.clearBought()"
                    class="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 font-bold text-[11px] hover:bg-rose-100 transition-colors flex items-center gap-1.5">
              <i class="fa-solid fa-trash-can text-xs"></i>
              <span class="hidden sm:inline">Очистити куплені</span>
            </button>
          </div>
        </div>

        <!-- Items List -->
        <div class="space-y-2.5">
          <div *ngFor="let item of filteredItems()"
               (click)="shoppingService.toggleItem(item.id)"
               class="p-4 rounded-2xl bg-white border transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer select-none group"
               [ngClass]="item.isBought ? 'border-slate-100 opacity-60 bg-slate-50/50' : 'border-slate-200 shadow-sm hover:border-slate-400'">
            
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all shrink-0"
                   [ngClass]="item.isBought ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 group-hover:border-black'">
                <i *ngIf="item.isBought" class="fa-solid fa-check text-xs"></i>
              </div>

              <div class="min-w-0">
                <p class="text-sm font-bold truncate text-slate-800" [class.line-through]="item.isBought">
                  {{ item.name }}
                </p>
                <p *ngIf="item.note" class="text-[10px] text-slate-400 truncate mt-0.5">{{ item.note }}</p>
              </div>
            </div>

            <div class="flex items-center gap-3 shrink-0">
              <span *ngIf="getStoreName(item.storeId)"
                    class="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider"
                    [style.backgroundColor]="getStoreColor(item.storeId) + '15'"
                    [style.color]="getStoreColor(item.storeId)"
                    [style.borderColor]="getStoreColor(item.storeId) + '30'">
                {{ getStoreName(item.storeId) }}
              </span>

              <span *ngIf="item.estimatedPrice" class="text-xs font-mono font-bold text-slate-800">
                {{ item.estimatedPrice }} ₴
              </span>

              <button (click)="$event.stopPropagation(); shoppingService.deleteItem(item.id)"
                      class="p-1.5 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100">
                <i class="fa-solid fa-trash-can text-xs"></i>
              </button>
            </div>
          </div>

          <div *ngIf="filteredItems().length === 0" class="py-16 text-center rounded-3xl bg-white border border-dashed border-slate-200 flex flex-col items-center justify-center gap-3">
            <div class="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 text-xl">
              <i class="fa-solid fa-basket-shopping"></i>
            </div>
            <div>
              <p class="text-sm font-bold text-slate-700">Список покупок порожній</p>
              <p class="text-xs text-slate-400 mt-0.5">Введіть товари вище або оберіть інший магазин</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  `
})
export class ShoppingComponent {
  shoppingService = inject(ShoppingService);
  financeData = inject(FinanceDataService);
  toast = inject(ToastService);

  activeStoreId = signal<string>('all');
  showBought = signal<boolean>(true);
  searchQuery = '';
  newItemName = '';
  newItemPrice: number | null = null;
  selectedStoreForAdd = 'all';

  isAddingStore = false;
  newStoreName = '';

  nonAllStores = computed(() => this.shoppingService.stores().filter(s => s.id !== 'all'));
  totalCount = computed(() => this.shoppingService.items().length);
  boughtCount = computed(() => this.shoppingService.items().filter(i => i.isBought).length);
  totalEstimated = computed(() => this.shoppingService.items().reduce((s, i) => s + (i.estimatedPrice || 0), 0));

  filteredItems = computed(() => {
    let items = this.shoppingService.items();
    const stId = this.activeStoreId();
    if (stId !== 'all') {
      items = items.filter(i => i.storeId === stId);
    }
    if (!this.showBought()) {
      items = items.filter(i => !i.isBought);
    }
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      items = items.filter(i => i.name.toLowerCase().includes(q));
    }
    return items;
  });

  addItem() {
    if (!this.newItemName.trim()) return;
    const storeTarget = this.selectedStoreForAdd === 'all'
      ? (this.activeStoreId() === 'all' ? (this.shoppingService.stores()[1]?.id || 'silpo') : this.activeStoreId())
      : this.selectedStoreForAdd;

    this.shoppingService.addItem(this.newItemName, storeTarget, this.newItemPrice || undefined);
    this.toast.show('Товар додано до списку!', 'success');
    this.newItemName = '';
    this.newItemPrice = null;
  }

  createStore() {
    if (!this.newStoreName.trim()) return;
    this.shoppingService.addStore(this.newStoreName);
    this.toast.show('Магазин додано!', 'success');
    this.newStoreName = '';
    this.isAddingStore = false;
  }

  getStoreName(storeId: string): string {
    const s = this.shoppingService.stores().find(x => x.id === storeId);
    return s ? s.name : '';
  }

  getStoreColor(storeId: string): string {
    const s = this.shoppingService.stores().find(x => x.id === storeId);
    return s && s.color ? s.color : '#10b981';
  }
}

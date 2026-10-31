import { Injectable, signal } from '@angular/core';
import { doc, onSnapshot, setDoc, Firestore } from 'firebase/firestore';
import { FirebaseSyncService } from './firebase-sync.service';

export interface ShoppingStore {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  updatedAt?: number;
}

export interface ShoppingItem {
  id: string;
  storeId: string;
  name: string;
  isBought: boolean;
  estimatedPrice?: number;
  note?: string;
  createdAt?: number;
  updatedAt?: number;
}

const DEFAULT_STORES: ShoppingStore[] = [
  { id: 'all', name: 'Усі магазини', color: '#10b981' },
  { id: 'silpo', name: 'Сільпо', color: '#f59e0b' },
  { id: 'atb', name: 'АТБ', color: '#3b82f6' },
  { id: 'epicenter', name: 'Епіцентр', color: '#8b5cf6' },
  { id: 'pharmacy', name: 'Аптека', color: '#ef4444' }
];

const STORES_KEY = 'eta_shopping_stores';
const ITEMS_KEY = 'eta_shopping_items';

@Injectable({
  providedIn: 'root'
})
export class ShoppingService {
  stores = signal<ShoppingStore[]>(this.loadStores());
  items = signal<ShoppingItem[]>(this.loadItems());
  isSyncing = signal<boolean>(false);

  private db: Firestore | null = null;

  constructor(private firebaseSync: FirebaseSyncService) {
    this.initFirebaseSync();
  }

  private loadStores(): ShoppingStore[] {
    try {
      const s = localStorage.getItem(STORES_KEY);
      return s ? JSON.parse(s) : DEFAULT_STORES;
    } catch {
      return DEFAULT_STORES;
    }
  }

  private loadItems(): ShoppingItem[] {
    try {
      const s = localStorage.getItem(ITEMS_KEY);
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  }

  private initFirebaseSync() {
    try {
      const app = this.firebaseSync.getFirebaseApp();
      if (!app) return;
      // Get Firestore from firebase
      import('firebase/firestore').then(({ getFirestore }) => {
        this.db = getFirestore(app);
        const docRef = doc(this.db, 'shared_finance', 'shopping');
        onSnapshot(docRef, (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            if (Array.isArray(data['stores']) && data['stores'].length > 0) {
              this.stores.set(data['stores']);
              localStorage.setItem(STORES_KEY, JSON.stringify(data['stores']));
            }
            if (Array.isArray(data['items'])) {
              this.items.set(data['items']);
              localStorage.setItem(ITEMS_KEY, JSON.stringify(data['items']));
            }
          }
        });
      });
    } catch (e) {
      console.warn('Firebase shopping subscription failed in ExpenseTracker:', e);
    }
  }

  async syncToFirebase(stores: ShoppingStore[], items: ShoppingItem[]) {
    if (!this.db) return;
    try {
      this.isSyncing.set(true);
      const docRef = doc(this.db, 'shared_finance', 'shopping');
      await setDoc(docRef, {
        stores,
        items,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.error('Firebase sync error:', e);
    } finally {
      this.isSyncing.set(false);
    }
  }

  addItem(name: string, storeId: string = 'all', estimatedPrice?: number, note?: string) {
    const trimmed = name.trim();
    if (!trimmed) return;

    const newItem: ShoppingItem = {
      id: `shop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      storeId: storeId === 'all' ? (this.stores()[1]?.id || 'silpo') : storeId,
      isBought: false,
      estimatedPrice,
      note,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const updated = [newItem, ...this.items()];
    this.items.set(updated);
    localStorage.setItem(ITEMS_KEY, JSON.stringify(updated));
    this.syncToFirebase(this.stores(), updated);
  }

  toggleItem(id: string) {
    const updated = this.items().map(i => i.id === id ? { ...i, isBought: !i.isBought, updatedAt: Date.now() } : i);
    this.items.set(updated);
    localStorage.setItem(ITEMS_KEY, JSON.stringify(updated));
    this.syncToFirebase(this.stores(), updated);
  }

  deleteItem(id: string) {
    const updated = this.items().filter(i => i.id !== id);
    this.items.set(updated);
    localStorage.setItem(ITEMS_KEY, JSON.stringify(updated));
    this.syncToFirebase(this.stores(), updated);
  }

  clearBought() {
    const updated = this.items().filter(i => !i.isBought);
    this.items.set(updated);
    localStorage.setItem(ITEMS_KEY, JSON.stringify(updated));
    this.syncToFirebase(this.stores(), updated);
  }

  addStore(name: string, color: string = '#10b981') {
    const trimmed = name.trim();
    if (!trimmed) return;

    const newStore: ShoppingStore = {
      id: `store_${Date.now()}`,
      name: trimmed,
      color,
      updatedAt: Date.now()
    };

    const updated = [...this.stores(), newStore];
    this.stores.set(updated);
    localStorage.setItem(STORES_KEY, JSON.stringify(updated));
    this.syncToFirebase(updated, this.items());
  }
}

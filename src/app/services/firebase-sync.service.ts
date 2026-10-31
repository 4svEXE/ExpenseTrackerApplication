import { Injectable, signal } from '@angular/core';
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  Firestore,
  Unsubscribe
} from 'firebase/firestore';

export interface FirebaseFinanceConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export const DEFAULT_DEVOS_FIREBASE_CONFIG: FirebaseFinanceConfig = {
  apiKey: 'AIzaSyATpqM-Yt1GRxZS8iotrEo4ugeoGhZ7Kbw',
  authDomain: 'devos-59471.firebaseapp.com',
  projectId: 'devos-59471',
  storageBucket: 'devos-59471.firebasestorage.app',
  messagingSenderId: '499537875397',
  appId: '1:499537875397:web:f65d9e416ddcaa3e85bbac',
};

export interface DailyFinanceSummary {
  date: string; // YYYY-MM-DD
  income: number;
  expense: number;
  net: number;
}

export interface SharedFinancePayload {
  lastUpdated: string;
  currency: string;
  totalIncomeMonth: number;
  totalExpenseMonth: number;
  dailySummaries: DailyFinanceSummary[];
  recentTransactions: Array<{
    id: string;
    date: string;
    amount: number;
    currency: string;
    category: string;
    type: 'income' | 'expense';
    description?: string;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class FirebaseSyncService {
  private readonly SYNC_DOC_PATH = 'shared_finance/overview';
  private readonly SYNC_ENABLED_KEY = 'eta_firebase_sync_enabled';

  private app: FirebaseApp | null = null;
  private db: Firestore | null = null;
  private unsubscribeListener: Unsubscribe | null = null;

  isSyncEnabled = signal<boolean>(localStorage.getItem(this.SYNC_ENABLED_KEY) !== 'false');
  syncStatus = signal<'connected' | 'syncing' | 'idle' | 'error'>('idle');
  lastSyncedAt = signal<string | null>(localStorage.getItem('eta_last_synced_at'));

  constructor() {
    this.initFirebase();
  }

  initFirebase(config: FirebaseFinanceConfig = DEFAULT_DEVOS_FIREBASE_CONFIG) {
    try {
      if (getApps().length > 0) {
        this.app = getApps()[0];
      } else {
        this.app = initializeApp(config);
      }
      this.db = getFirestore(this.app);
      this.syncStatus.set('connected');
    } catch (err) {
      console.error('Firebase initialization error in ExpenseTracker:', err);
      this.syncStatus.set('error');
    }
  }

  getFirebaseApp(): FirebaseApp | null {
    if (!this.app && getApps().length > 0) {
      this.app = getApps()[0];
    }
    return this.app;
  }

  setSyncEnabled(enabled: boolean) {
    this.isSyncEnabled.set(enabled);
    localStorage.setItem(this.SYNC_ENABLED_KEY, enabled ? 'true' : 'false');
    if (!enabled && this.unsubscribeListener) {
      this.unsubscribeListener();
      this.unsubscribeListener = null;
    }
  }

  async publishFinanceData(payload: SharedFinancePayload): Promise<boolean> {
    if (!this.isSyncEnabled() || !this.db) return false;

    try {
      this.syncStatus.set('syncing');
      const docRef = doc(this.db, 'shared_finance', 'overview');
      await setDoc(docRef, {
        ...payload,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      const nowStr = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
      this.lastSyncedAt.set(nowStr);
      localStorage.setItem('eta_last_synced_at', nowStr);
      this.syncStatus.set('connected');
      return true;
    } catch (err) {
      console.error('Failed to publish finance data to Firebase:', err);
      this.syncStatus.set('error');
      return false;
    }
  }
}

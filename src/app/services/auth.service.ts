import { Injectable, signal } from '@angular/core';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  User,
  Auth
} from 'firebase/auth';
import { FirebaseSyncService } from './firebase-sync.service';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth: Auth | null = null;

  currentUser = signal<UserProfile | null>(null);
  isLoading = signal<boolean>(true);
  authError = signal<string | null>(null);

  constructor(private firebaseSync: FirebaseSyncService) {
    this.initAuth();
  }

  private initAuth() {
    try {
      const app = this.firebaseSync.getFirebaseApp();
      if (!app) {
        this.isLoading.set(false);
        return;
      }

      this.auth = getAuth(app);
      onAuthStateChanged(this.auth, (user: User | null) => {
        if (user) {
          this.currentUser.set({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL
          });
        } else {
          this.currentUser.set(null);
        }
        this.isLoading.set(false);
      });
    } catch (err) {
      console.error('Auth initialization error:', err);
      this.isLoading.set(false);
    }
  }

  async login(email: string, pass: string): Promise<boolean> {
    if (!this.auth) throw new Error('Firebase Auth не налаштовано');
    this.authError.set(null);
    try {
      await signInWithEmailAndPassword(this.auth, email, pass);
      return true;
    } catch (err: any) {
      const msg = this.translateError(err.code);
      this.authError.set(msg);
      throw new Error(msg);
    }
  }

  async register(email: string, pass: string): Promise<boolean> {
    if (!this.auth) throw new Error('Firebase Auth не налаштовано');
    this.authError.set(null);
    try {
      await createUserWithEmailAndPassword(this.auth, email, pass);
      return true;
    } catch (err: any) {
      const msg = this.translateError(err.code);
      this.authError.set(msg);
      throw new Error(msg);
    }
  }

  async loginWithGoogle(): Promise<boolean> {
    if (!this.auth) throw new Error('Firebase Auth не налаштовано');
    this.authError.set(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(this.auth, provider);
      return true;
    } catch (err: any) {
      const msg = this.translateError(err.code);
      this.authError.set(msg);
      throw new Error(msg);
    }
  }

  async resetPassword(email: string): Promise<boolean> {
    if (!this.auth) throw new Error('Firebase Auth не налаштовано');
    this.authError.set(null);
    try {
      await sendPasswordResetEmail(this.auth, email);
      return true;
    } catch (err: any) {
      const msg = this.translateError(err.code);
      this.authError.set(msg);
      throw new Error(msg);
    }
  }

  async logout(): Promise<void> {
    if (!this.auth) return;
    try {
      await signOut(this.auth);
      this.currentUser.set(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  }

  private translateError(code: string): string {
    switch (code) {
      case 'auth/invalid-email':
        return 'Некоректний формат email адреси';
      case 'auth/user-disabled':
        return 'Обліковий запис заблоковано';
      case 'auth/user-not-found':
        return 'Користувача з такою поштою не знайдено';
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Невірний пароль або облікові дані';
      case 'auth/email-already-in-use':
        return 'Користувач із цією адресою вже зареєстрований';
      case 'auth/weak-password':
        return 'Пароль занадто простий (має бути не менше 6 символів)';
      case 'auth/popup-closed-by-user':
        return 'Вікно авторизації було закрито';
      default:
        return 'Помилка автентифікації. Спробуйте ще раз.';
    }
  }
}

import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where,
  orderBy
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Transaction {
  id?: string;
  amount: number;
  category: string;
  date: Date;
  notes: string;
  type: 'income' | 'expense';
  userId: string;
}

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private firestore = inject(Firestore);
  private auth = inject(AuthService);

  add(transaction: Omit<Transaction, 'id'>) {
    const userId = this.auth.getCurrentUser()?.uid;
    if (!userId) throw new Error('User not authenticated');
    return addDoc(collection(this.firestore, 'transactions'), { ...transaction, userId });
  }

  get(): Observable<Transaction[]> {
    const userId = this.auth.getCurrentUser()?.uid;
    if (!userId) return new Observable();
    const q = query(
      collection(this.firestore, 'transactions'),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Transaction[]>;
  }

  update(id: string, transaction: Partial<Transaction>) {
    return updateDoc(doc(this.firestore, `transactions/${id}`), transaction);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, `transactions/${id}`));
  }
}

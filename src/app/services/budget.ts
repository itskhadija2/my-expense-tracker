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
  where
} from '@angular/fire/firestore';
import { Observable, combineLatest, map } from 'rxjs';
import { AuthService } from './auth.service';
import { TransactionService } from './transaction';

export interface Budget {
  id?: string;
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM
  userId: string;
}

@Injectable({
  providedIn: 'root'
})
export class BudgetService {
  private firestore = inject(Firestore);
  private auth = inject(AuthService);
  private txService = inject(TransactionService);

  add(budget: Omit<Budget, 'id'>) {
    const userId = this.auth.getCurrentUser()?.uid;
    if (!userId) throw new Error('User not authenticated');
    return addDoc(collection(this.firestore, 'budgets'), { ...budget, userId });
  }

  get(): Observable<Budget[]> {
    const userId = this.auth.getCurrentUser()?.uid;
    if (!userId) return new Observable();
    const q = query(collection(this.firestore, 'budgets'), where('userId', '==', userId));
    return collectionData(q, { idField: 'id' }) as Observable<Budget[]>;
  }

  update(id: string, budget: Partial<Budget>) {
    return updateDoc(doc(this.firestore, `budgets/${id}`), budget);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, `budgets/${id}`));
  }

  getBudgetVsActual(month: string): Observable<{ categoryId: string; budgeted: number; actual: number }[]> {
    const budgets$ = this.get().pipe(
      map(budgets => budgets.filter(b => b.month === month))
    );
    const transactions$ = this.txService.get().pipe(
      map(txs => txs.filter(tx => {
        const txMonth = tx.date.toISOString().slice(0, 7);
        return txMonth === month && tx.type === 'expense';
      }))
    );

    return combineLatest([budgets$, transactions$]).pipe(
      map(([budgets, transactions]) => {
        const result = budgets.map(budget => {
          const actual = transactions
            .filter(tx => tx.category === budget.categoryId)
            .reduce((sum, tx) => sum + tx.amount, 0);
          return {
            categoryId: budget.categoryId,
            budgeted: budget.amount,
            actual
          };
        });
        return result;
      })
    );
  }
}

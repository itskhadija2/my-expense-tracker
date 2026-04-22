import { Injectable, inject, signal } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  deleteDoc,
  doc,
  updateDoc
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Category {
  id?: string;
  name: string;
  color: string;
  icon: string;
  type: 'income' | 'expense';
  userId: string;
  isDefault?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private firestore = inject(Firestore);
  private auth = inject(AuthService);

  private defaultCategories: Category[] = [
    { name: 'Food', color: '#FF6B6B', icon: '🍔', type: 'expense', isDefault: true, userId: '' },
    { name: 'Rent', color: '#4ECDC4', icon: '🏠', type: 'expense', isDefault: true, userId: '' },
    { name: 'Travel', color: '#45B7D1', icon: '✈️', type: 'expense', isDefault: true, userId: '' },
    { name: 'Entertainment', color: '#96CEB4', icon: '🎬', type: 'expense', isDefault: true, userId: '' },
    { name: 'Salary', color: '#28a745', icon: '💼', type: 'income', isDefault: true, userId: '' },
    { name: 'Freelance', color: '#20c997', icon: '💻', type: 'income', isDefault: true, userId: '' }
  ];

  getCategories() {
    const userId = this.auth.getCurrentUser()?.uid;
    if (!userId) return signal<Category[]>([]);
    // For now, return defaults + user categories
    // TODO: Implement user categories from Firestore
    return signal(this.defaultCategories);
  }

  add(category: Omit<Category, 'id'>) {
    const userId = this.auth.getCurrentUser()?.uid;
    if (!userId) throw new Error('User not authenticated');
    return addDoc(collection(this.firestore, 'categories'), { ...category, userId });
  }

  get(): Observable<Category[]> {
    const userId = this.auth.getCurrentUser()?.uid;
    if (!userId) return new Observable();
    return collectionData(collection(this.firestore, 'categories'), { idField: 'id' }) as Observable<Category[]>;
  }

  update(id: string, category: Partial<Category>) {
    return updateDoc(doc(this.firestore, `categories/${id}`), category);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, `categories/${id}`));
  }
}

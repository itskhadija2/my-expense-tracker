import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TransactionService, Transaction } from '../../services/transaction';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  template: `
    <div class="transactions-container">
      <div class="header">
        <h2>Transactions</h2>
        <a routerLink="/dashboard" class="back-btn">← Back to Dashboard</a>
      </div>

      <div class="add-transaction">
        <h3>Add Transaction</h3>
        <form [formGroup]="form" (ngSubmit)="addTransaction()">
          <div class="form-row">
            <div class="form-group">
              <label>Amount</label>
              <input formControlName="amount" type="number" step="0.01" required>
            </div>
            <div class="form-group">
              <label>Type</label>
              <select formControlName="type">
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Category</label>
              <select formControlName="category">
                <option *ngFor="let cat of categories()" [value]="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Date</label>
              <input formControlName="date" type="date" required>
            </div>
          </div>
          <div class="form-group">
            <label>Notes</label>
            <textarea formControlName="notes" rows="3"></textarea>
          </div>
          <button type="submit" [disabled]="form.invalid">Add Transaction</button>
        </form>
      </div>

      <div class="transactions-list">
        <h3>Transaction History</h3>
        <div class="filters">
          <input [(ngModel)]="searchTerm" placeholder="Search notes..." (input)="filterTransactions()">
          <select [(ngModel)]="filterType" (change)="filterTransactions()">
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select [(ngModel)]="filterCategory" (change)="filterTransactions()">
            <option value="">All Categories</option>
            <option *ngFor="let cat of categories()" [value]="cat.id">{{ cat.name }}</option>
          </select>
        </div>
        <div class="transaction-item" *ngFor="let tx of filteredTransactions()">
          <div class="tx-info">
            <div class="tx-amount" [class.income]="tx.type === 'income'" [class.expense]="tx.type === 'expense'">
              {{ tx.type === 'income' ? '+' : '-' }}{{ tx.amount | currency }}
            </div>
            <div class="tx-details">
              <div class="tx-category">{{ getCategoryName(tx.category) }}</div>
              <div class="tx-date">{{ tx.date | date:'short' }}</div>
              <div class="tx-notes" *ngIf="tx.notes">{{ tx.notes }}</div>
            </div>
          </div>
          <div class="tx-actions">
            <button (click)="editTransaction(tx)">Edit</button>
            <button (click)="deleteTransaction(tx.id!)" class="delete">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .transactions-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .back-btn {
      color: #007bff;
      text-decoration: none;
    }
    .add-transaction, .transactions-list {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }
    .form-row {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .form-group {
      flex: 1;
    }
    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
    }
    input, select, textarea {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    button {
      background: #007bff;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 4px;
      cursor: pointer;
    }
    button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    .filters {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .transaction-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-bottom: 1px solid #eee;
    }
    .tx-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .tx-amount {
      font-size: 1.2rem;
      font-weight: bold;
    }
    .tx-amount.income {
      color: #28a745;
    }
    .tx-amount.expense {
      color: #dc3545;
    }
    .tx-details {
      flex: 1;
    }
    .tx-category {
      font-weight: 500;
    }
    .tx-date {
      color: #666;
      font-size: 0.9rem;
    }
    .tx-notes {
      color: #666;
      font-size: 0.9rem;
      margin-top: 0.25rem;
    }
    .tx-actions {
      display: flex;
      gap: 0.5rem;
    }
    .delete {
      background: #dc3545;
    }
  `]
})
export class TransactionsComponent {
  private fb = inject(FormBuilder);
  private txService = inject(TransactionService);
  private catService = inject(CategoryService);

  transactions = signal<Transaction[]>([]);
  categories = this.catService.getCategories();
  searchTerm = '';
  filterType = '';
  filterCategory = '';

  form = this.fb.group({
    amount: [0, [Validators.required, Validators.min(0.01)]],
    type: ['expense', Validators.required],
    category: ['', Validators.required],
    date: [new Date().toISOString().split('T')[0], Validators.required],
    notes: ['']
  });

  filteredTransactions = computed(() => {
    let txs = this.transactions();
    if (this.searchTerm) {
      txs = txs.filter(tx => tx.notes?.toLowerCase().includes(this.searchTerm.toLowerCase()));
    }
    if (this.filterType) {
      txs = txs.filter(tx => tx.type === this.filterType);
    }
    if (this.filterCategory) {
      txs = txs.filter(tx => tx.category === this.filterCategory);
    }
    return txs;
  });

  constructor() {
    this.txService.get().subscribe(txs => {
      this.transactions.set(txs);
    });
  }

  addTransaction() {
    if (this.form.valid) {
      const formValue = this.form.value;
      const transaction: Omit<Transaction, 'id'> = {
        amount: formValue.amount!,
        type: formValue.type as 'income' | 'expense',
        category: formValue.category!,
        date: new Date(formValue.date!),
        notes: formValue.notes || '',
        userId: '' // Will be set in service
      };
      this.txService.add(transaction).then(() => {
        this.form.reset({
          amount: 0,
          type: 'expense',
          category: '',
          date: new Date().toISOString().split('T')[0],
          notes: ''
        });
      });
    }
  }

  editTransaction(tx: Transaction) {
    // TODO: Implement edit modal or inline edit
    alert('Edit functionality coming soon');
  }

  deleteTransaction(id: string) {
    if (confirm('Are you sure you want to delete this transaction?')) {
      this.txService.delete(id);
    }
  }

  filterTransactions() {
    // Trigger computed signal update
  }

  getCategoryName(id: string): string {
    const cat = this.categories().find(c => c.id === id);
    return cat ? cat.name : 'Unknown';
  }
}
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BudgetService, Budget } from '../../services/budget';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="budget-container">
      <div class="header">
        <h2>Budget Planning</h2>
        <a routerLink="/dashboard" class="back-btn">← Back to Dashboard</a>
      </div>

      <div class="current-month">
        <h3>Budget for {{ currentMonth | date:'MMMM yyyy' }}</h3>
        <div class="budget-summary">
          <div class="summary-item">
            <span>Total Budgeted:</span>
            <span>{{ totalBudgeted() | currency }}</span>
          </div>
          <div class="summary-item">
            <span>Total Spent:</span>
            <span>{{ totalSpent() | currency }}</span>
          </div>
          <div class="summary-item" [class.over-budget]="totalSpent() > totalBudgeted()">
            <span>Remaining:</span>
            <span>{{ (totalBudgeted() - totalSpent()) | currency }}</span>
          </div>
        </div>
      </div>

      <div class="add-budget">
        <h3>Set Budget</h3>
        <form [formGroup]="form" (ngSubmit)="addBudget()">
          <div class="form-row">
            <div class="form-group">
              <label>Category</label>
              <select formControlName="categoryId">
                <option *ngFor="let cat of expenseCategories()" [value]="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Monthly Budget</label>
              <input formControlName="amount" type="number" step="0.01" required>
            </div>
          </div>
          <button type="submit" [disabled]="form.invalid">Set Budget</button>
        </form>
      </div>

      <div class="budget-list">
        <h3>Category Budgets</h3>
        <div class="budget-item" *ngFor="let item of budgetVsActual()">
          <div class="budget-info">
            <div class="category-name">{{ getCategoryName(item.categoryId) }}</div>
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="getProgressPercentage(item)"></div>
            </div>
            <div class="budget-details">
              <span>Budgeted: {{ item.budgeted | currency }}</span>
              <span>Spent: {{ item.actual | currency }}</span>
              <span>Remaining: {{ (item.budgeted - item.actual) | currency }}</span>
            </div>
          </div>
          <div class="budget-actions">
            <button (click)="editBudget(item)">Edit</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .budget-container {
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
    .current-month {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }
    .budget-summary {
      display: flex;
      gap: 2rem;
      margin-top: 1rem;
    }
    .summary-item {
      text-align: center;
    }
    .summary-item span:first-child {
      display: block;
      font-weight: 500;
      color: #666;
    }
    .summary-item span:last-child {
      font-size: 1.2rem;
      font-weight: bold;
    }
    .over-budget span:last-child {
      color: #dc3545;
    }
    .add-budget {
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
    input, select {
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
    .budget-list {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .budget-item {
      padding: 1rem;
      border-bottom: 1px solid #eee;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .budget-item:last-child {
      border-bottom: none;
    }
    .budget-info {
      flex: 1;
    }
    .category-name {
      font-weight: 500;
      margin-bottom: 0.5rem;
    }
    .progress-bar {
      width: 100%;
      height: 8px;
      background: #eee;
      border-radius: 4px;
      margin-bottom: 0.5rem;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: #28a745;
      transition: width 0.3s ease;
    }
    .progress-fill[style*="100"] {
      background: #dc3545;
    }
    .budget-details {
      display: flex;
      gap: 1rem;
      font-size: 0.9rem;
      color: #666;
    }
    .budget-actions {
      display: flex;
      gap: 0.5rem;
    }
  `]
})
export class BudgetComponent {
  private fb = inject(FormBuilder);
  private budgetService = inject(BudgetService);
  private catService = inject(CategoryService);

  currentMonth = new Date();
  budgets = signal<Budget[]>([]);
  budgetVsActual = signal<{ categoryId: string; budgeted: number; actual: number }[]>([]);
  expenseCategories = computed(() => this.catService.getCategories()().filter((c: any) => c.type === 'expense'));

  totalBudgeted = computed(() => this.budgetVsActual().reduce((sum, item) => sum + item.budgeted, 0));
  totalSpent = computed(() => this.budgetVsActual().reduce((sum, item) => sum + item.actual, 0));

  form = this.fb.group({
    categoryId: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]]
  });

  constructor() {
    const monthStr = this.currentMonth.toISOString().slice(0, 7);
    this.budgetService.getBudgetVsActual(monthStr).subscribe((data: any) => {
      this.budgetVsActual.set(data);
    });
  }

  addBudget() {
    if (this.form.valid) {
      const formValue = this.form.value;
      const budget: Omit<Budget, 'id'> = {
        categoryId: formValue.categoryId!,
        amount: formValue.amount!,
        month: this.currentMonth.toISOString().slice(0, 7),
        userId: '' // Will be set in service
      };
      this.budgetService.add(budget).then(() => {
        this.form.reset({ categoryId: '', amount: 0 });
        // Refresh data
        this.refreshBudgetData();
      });
    }
  }

  editBudget(item: { categoryId: string; budgeted: number; actual: number }) {
    // TODO: Implement edit
    alert('Edit functionality coming soon');
  }

  refreshBudgetData() {
    const monthStr = this.currentMonth.toISOString().slice(0, 7);
    this.budgetService.getBudgetVsActual(monthStr).subscribe(data => {
      this.budgetVsActual.set(data);
    });
  }

  getCategoryName(id: string): string {
    const cat = this.expenseCategories().find(c => c.id === id);
    return cat ? cat.name : 'Unknown';
  }

  getProgressPercentage(item: { budgeted: number; actual: number }): number {
    if (item.budgeted === 0) return 0;
    const percentage = (item.actual / item.budgeted) * 100;
    return Math.min(percentage, 100);
  }
}

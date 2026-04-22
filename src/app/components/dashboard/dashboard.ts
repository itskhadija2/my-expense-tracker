import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TransactionService, Transaction } from '../../services/transaction';
import { BudgetService } from '../../services/budget';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>Expense Tracker</h1>
        <div class="user-actions">
          <a routerLink="/profile" class="profile-link">Profile</a>
          <button (click)="logout()" class="logout-btn">Logout</button>
        </div>
      </header>

      <nav class="dashboard-nav">
        <a routerLink="/transactions" class="nav-link">Transactions</a>
        <a routerLink="/categories" class="nav-link">Categories</a>
        <a routerLink="/budget" class="nav-link">Budget</a>
      </nav>

      <div class="dashboard-content">
        <div class="summary-cards">
          <div class="card">
            <h3>Total Income</h3>
            <p class="amount income">{{ totalIncome() | currency }}</p>
          </div>
          <div class="card">
            <h3>Total Expenses</h3>
            <p class="amount expense">{{ totalExpenses() | currency }}</p>
          </div>
          <div class="card">
            <h3>Net Balance</h3>
            <p class="amount" [class]="netBalance() >= 0 ? 'positive' : 'negative'">
              {{ netBalance() | currency }}
            </p>
          </div>
          <div class="card">
            <h3>Budget Status</h3>
            <p class="budget-status" [class]="budgetStatus()">
              {{ budgetStatusText() }}
            </p>
          </div>
        </div>

        <div class="charts-section">
          <div class="chart-container">
            <h3>Income vs Expenses</h3>
            <p>Chart coming soon...</p>
          </div>

          <div class="chart-container">
            <h3>Expenses by Category</h3>
            <p>Chart coming soon...</p>
          </div>
        </div>

        <div class="recent-transactions">
          <h3>Recent Transactions</h3>
          <div class="transaction-list">
            <div class="transaction-item" *ngFor="let tx of recentTransactions()">
              <div class="tx-info">
                <span class="tx-amount" [class]="tx.type">
                  {{ tx.type === 'income' ? '+' : '-' }}{{ tx.amount | currency }}
                </span>
                <span class="tx-category">{{ getCategoryName(tx.category) }}</span>
                <span class="tx-date">{{ tx.date | date:'short' }}</span>
              </div>
              <div class="tx-notes" *ngIf="tx.notes">{{ tx.notes }}</div>
            </div>
          </div>
          <a routerLink="/transactions" class="view-all">View All Transactions</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: #f8f9fa;
    }
    .dashboard-header {
      background: white;
      padding: 1rem 2rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .user-actions {
      display: flex;
      gap: 1rem;
      align-items: center;
    }
    .profile-link {
      color: #007bff;
      text-decoration: none;
    }
    .logout-btn {
      background: #dc3545;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      cursor: pointer;
    }
    .dashboard-nav {
      background: white;
      padding: 1rem 2rem;
      border-bottom: 1px solid #eee;
      display: flex;
      gap: 2rem;
    }
    .nav-link {
      color: #007bff;
      text-decoration: none;
      font-weight: 500;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      transition: background 0.2s;
    }
    .nav-link:hover {
      background: #f8f9fa;
    }
    .dashboard-content {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .card {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .card h3 {
      margin: 0 0 0.5rem 0;
      color: #666;
      font-size: 0.9rem;
      text-transform: uppercase;
    }
    .amount {
      font-size: 2rem;
      font-weight: bold;
      margin: 0;
    }
    .income {
      color: #28a745;
    }
    .expense {
      color: #dc3545;
    }
    .positive {
      color: #28a745;
    }
    .negative {
      color: #dc3545;
    }
    .budget-status {
      font-size: 1.2rem;
      font-weight: bold;
      margin: 0;
    }
    .budget-status.on-track {
      color: #28a745;
    }
    .budget-status.warning {
      color: #ffc107;
    }
    .budget-status.over {
      color: #dc3545;
    }
    .charts-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;
    }
    .chart-container {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .chart-container h3 {
      margin-bottom: 1rem;
      color: #333;
    }
    .recent-transactions {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .transaction-list {
      margin-bottom: 1rem;
    }
    .transaction-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0;
      border-bottom: 1px solid #eee;
    }
    .transaction-item:last-child {
      border-bottom: none;
    }
    .tx-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .tx-amount {
      font-weight: bold;
      font-size: 1.1rem;
    }
    .tx-amount.income {
      color: #28a745;
    }
    .tx-amount.expense {
      color: #dc3545;
    }
    .tx-category {
      color: #666;
    }
    .tx-date {
      color: #999;
      font-size: 0.9rem;
    }
    .tx-notes {
      color: #666;
      font-size: 0.9rem;
      margin-top: 0.25rem;
    }
    .view-all {
      color: #007bff;
      text-decoration: none;
      font-weight: 500;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private txService = inject(TransactionService);
  private budgetService = inject(BudgetService);
  private catService = inject(CategoryService);

  transactions = signal<Transaction[]>([]);
  budgetData = signal<{ categoryId: string; budgeted: number; actual: number }[]>([]);

  totalIncome = computed(() =>
    this.transactions().filter(tx => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0)
  );

  totalExpenses = computed(() =>
    this.transactions().filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0)
  );

  netBalance = computed(() => this.totalIncome() - this.totalExpenses());

  budgetStatus = computed(() => {
    const totalBudgeted = this.budgetData().reduce((sum, b) => sum + b.budgeted, 0);
    const totalSpent = this.budgetData().reduce((sum, b) => sum + b.actual, 0);
    const ratio = totalSpent / totalBudgeted;
    if (ratio <= 0.8) return 'on-track';
    if (ratio <= 1) return 'warning';
    return 'over';
  });

  budgetStatusText = computed(() => {
    const status = this.budgetStatus();
    if (status === 'on-track') return 'On Track';
    if (status === 'warning') return 'Near Limit';
    return 'Over Budget';
  });

  recentTransactions = computed(() =>
    this.transactions().slice(0, 5)
  );

  ngOnInit() {
    this.txService.get().subscribe(txs => {
      this.transactions.set(txs);
    });

    const currentMonth = new Date().toISOString().slice(0, 7);
    this.budgetService.getBudgetVsActual(currentMonth).subscribe(data => {
      this.budgetData.set(data);
    });
  }

  logout() {
    this.auth.logout().then(() => {
      window.location.href = '/login';
    });
  }

  getCategoryName(id: string): string {
    const cat = this.catService.getCategories()().find(c => c.id === id);
    return cat ? cat.name : 'Unknown';
  }
}
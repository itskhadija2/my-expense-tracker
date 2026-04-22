import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CategoryService, Category } from '../../services/category';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="categories-container">
      <div class="header">
        <h2>Categories</h2>
        <a routerLink="/dashboard" class="back-btn">← Back to Dashboard</a>
      </div>

      <div class="add-category">
        <h3>Add Category</h3>
        <form [formGroup]="form" (ngSubmit)="addCategory()">
          <div class="form-row">
            <div class="form-group">
              <label>Name</label>
              <input formControlName="name" required>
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
              <label>Color</label>
              <input formControlName="color" type="color">
            </div>
            <div class="form-group">
              <label>Icon</label>
              <input formControlName="icon" placeholder="🍔">
            </div>
          </div>
          <button type="submit" [disabled]="form.invalid">Add Category</button>
        </form>
      </div>

      <div class="categories-grid">
        <div class="category-card" *ngFor="let cat of categories()">
          <div class="category-icon" [style.background-color]="cat.color">
            {{ cat.icon }}
          </div>
          <div class="category-info">
            <h4>{{ cat.name }}</h4>
            <span class="category-type" [class]="cat.type">{{ cat.type }}</span>
          </div>
          <div class="category-actions" *ngIf="!cat.isDefault">
            <button (click)="editCategory(cat)">Edit</button>
            <button (click)="deleteCategory(cat.id!)" class="delete">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .categories-container {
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
    .add-category {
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
    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 1rem;
    }
    .category-card {
      background: white;
      padding: 1rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .category-icon {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }
    .category-info {
      flex: 1;
    }
    .category-type {
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.8rem;
      text-transform: uppercase;
    }
    .category-type.expense {
      background: #ffe6e6;
      color: #dc3545;
    }
    .category-type.income {
      background: #e6ffe6;
      color: #28a745;
    }
    .category-actions {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .delete {
      background: #dc3545;
    }
  `]
})
export class CategoriesComponent {
  private fb = inject(FormBuilder);
  private catService = inject(CategoryService);

  categories = this.catService.getCategories();

  form = this.fb.group({
    name: ['', Validators.required],
    type: ['expense', Validators.required],
    color: ['#FF6B6B', Validators.required],
    icon: ['🍔', Validators.required]
  });

  addCategory() {
    if (this.form.valid) {
      const formValue = this.form.value;
      const category: Omit<Category, 'id'> = {
        name: formValue.name!,
        type: formValue.type as 'income' | 'expense',
        color: formValue.color!,
        icon: formValue.icon!,
        userId: '' // Will be set in service
      };
      this.catService.add(category).then(() => {
        this.form.reset({
          name: '',
          type: 'expense',
          color: '#FF6B6B',
          icon: '🍔'
        });
      });
    }
  }

  editCategory(cat: Category) {
    // TODO: Implement edit
    alert('Edit functionality coming soon');
  }

  deleteCategory(id: string) {
    if (confirm('Are you sure you want to delete this category?')) {
      this.catService.delete(id);
    }
  }
}

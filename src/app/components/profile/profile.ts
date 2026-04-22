import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="profile-container">
      <div class="header">
        <h2>Profile Management</h2>
        <a routerLink="/dashboard" class="back-btn">← Back to Dashboard</a>
      </div>

      <div class="profile-card">
        <h3>Personal Information</h3>
        <form [formGroup]="form" (ngSubmit)="updateProfile()">
          <div class="form-group">
            <label>Name</label>
            <input formControlName="name" placeholder="Your name">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input formControlName="email" type="email" readonly>
          </div>
          <div class="form-group">
            <label>Monthly Budget Goal</label>
            <input formControlName="budgetGoal" type="number" step="0.01" placeholder="0.00">
          </div>
          <button type="submit" [disabled]="form.invalid">Update Profile</button>
        </form>
      </div>

      <div class="account-actions">
        <h3>Account Actions</h3>
        <button (click)="logout()" class="logout-btn">Logout</button>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 600px;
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
    .profile-card, .account-actions {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }
    .form-group {
      margin-bottom: 1rem;
    }
    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
    }
    input {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    input[readonly] {
      background: #f5f5f5;
      cursor: not-allowed;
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
    .logout-btn {
      background: #dc3545;
    }
  `]
})
export class ProfileComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  form = this.fb.group({
    name: [''],
    email: [''],
    budgetGoal: [0]
  });

  constructor() {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.form.patchValue({
        email: user.email || '',
        name: user.displayName || ''
      });
    }
  }

  updateProfile() {
    if (this.form.valid) {
      // TODO: Save to Firestore
      alert('Profile updated successfully!');
    }
  }

  logout() {
    this.auth.logout().then(() => {
      window.location.href = '/login';
    });
  }
}
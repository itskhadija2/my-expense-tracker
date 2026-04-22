import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-box">
        <h2>Create Account</h2>

        <form [formGroup]="form" (ngSubmit)="register()">
          <div class="form-group">
            <input formControlName="email" type="email" placeholder="Email" required>
            <div class="error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
              <span *ngIf="form.get('email')?.hasError('required')">Email is required</span>
              <span *ngIf="form.get('email')?.hasError('email')">Please enter a valid email</span>
            </div>
          </div>
          <div class="form-group">
            <input formControlName="password" type="password" placeholder="Password (min 6 characters)" required>
            <div class="error" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">
              <span *ngIf="form.get('password')?.hasError('required')">Password is required</span>
              <span *ngIf="form.get('password')?.hasError('minlength')">Password must be at least 6 characters</span>
            </div>
          </div>
          <button type="submit">Register</button>
        </form>

        <div class="divider">or</div>

        <button class="google-btn" (click)="registerWithGoogle()">
          <span>Continue with Google</span>
        </button>

        <p>Already have an account? <a routerLink="/login">Login</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background: #f5f5f5;
    }
    .auth-box {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 400px;
    }
    .form-group {
      margin-bottom: 1rem;
    }
    input {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
    }
    .error {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }
    button {
      width: 100%;
      padding: 0.75rem;
      background: #28a745;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      margin-bottom: 1rem;
    }
    button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    .google-btn {
      background: #db4437 !important;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .divider {
      text-align: center;
      margin: 1rem 0;
      color: #666;
    }
    p {
      text-align: center;
      margin-top: 1rem;
    }
    a {
      color: #007bff;
      text-decoration: none;
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  register() {
    if (this.form.valid) {
      const { email, password } = this.form.value;
      this.auth.register(email!, password!)
        .then(() => this.router.navigate(['/dashboard']))
        .catch((e: any) => alert(e.message));
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
    }
  }

  registerWithGoogle() {
    this.auth.loginWithGoogle()
      .then(() => this.router.navigate(['/dashboard']))
      .catch((e: any) => alert(e.message));
  }
}
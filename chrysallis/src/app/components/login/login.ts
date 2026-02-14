import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
      <div class="w-full max-w-md">
        <div class="text-center mb-6">
          <div class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 shadow">
            <span class="text-xl">🦋</span>
            <span class="text-lg font-semibold text-gray-200">Chrysallis Ops</span>
          </div>
        </div>

        <div class="bg-gray-800 p-6 sm:p-8 rounded-xl shadow-2xl border border-gray-700">
          <h1 class="text-2xl sm:text-3xl font-bold text-gray-100 mb-2 text-center">
            {{ isRegisterMode() ? '📝 Inscription' : '🔐 Connexion' }}
          </h1>
          <p class="text-gray-400 text-center mb-6">Accédez au tableau de bord des opérations</p>

          @if (errorMessage()) {
            <div class="bg-red-900/60 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
              {{ errorMessage() }}
            </div>
          }

          <form [formGroup]="authForm" (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Nom d'utilisateur</label>
              <input 
                type="text" 
                formControlName="username"
                class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Votre nom d'utilisateur"
                autofocus
              />
              @if (authForm.get('username')?.invalid && authForm.get('username')?.touched) {
                <p class="text-red-400 text-xs mt-1">Minimum 3 caractères</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Mot de passe</label>
              <div class="relative">
                <input 
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  class="w-full px-4 py-2 pr-12 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="••••••••"
                />
                <button type="button" (click)="togglePassword()" class="absolute inset-y-0 right-2 px-2 text-gray-300 hover:text-gray-100">
                  {{ showPassword() ? '🙈' : '👁️' }}
                </button>
              </div>
              @if (authForm.get('password')?.invalid && authForm.get('password')?.touched) {
                <p class="text-red-400 text-xs mt-1">Minimum 6 caractères</p>
              }
            </div>

            <button 
              type="submit"
              [disabled]="authForm.invalid || isLoading()"
              class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors"
            >
              @if (isLoading()) {
                <span>⏳ Chargement...</span>
              } @else {
                <span>{{ isRegisterMode() ? 'S\'inscrire' : 'Se connecter' }}</span>
              }
            </button>
          </form>

          <div class="mt-6 text-center">
            <button 
              (click)="toggleMode()"
              class="text-indigo-400 hover:text-indigo-300 text-sm"
            >
              {{ isRegisterMode() 
                ? 'Déjà un compte ? Se connecter' 
                : 'Pas de compte ? S\'inscrire' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isRegisterMode = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);

  authForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  toggleMode() {
    this.isRegisterMode.update(v => !v);
    this.errorMessage.set('');
    this.authForm.reset();
  }

  togglePassword() {
    this.showPassword.update(v => !v);
  }

  onSubmit() {
    if (this.authForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    const { username, password } = this.authForm.value;

    const request$ = this.isRegisterMode()
      ? this.authService.register(username!, password!)
      : this.authService.login(username!, password!);

    request$.subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Erreur d\'authentification');
        console.error('❌ Erreur auth:', err);
      }
    });
  }
}

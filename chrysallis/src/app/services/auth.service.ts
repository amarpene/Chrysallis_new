import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface AuthUser {
    id: string;
    username: string;
    role: string;
}

export interface AuthResponse {
    access_token: string;
    user: AuthUser;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:3000/auth';
    currentUser = signal<AuthUser | null>(null);

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        // Charger l'utilisateur depuis le localStorage au démarrage
        const user = this.getStoredUser();
        if (user) {
            this.currentUser.set(user);
        }
    }

    register(username: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, {
            username,
            password
        }).pipe(
            tap(response => {
                this.handleAuthSuccess(response);
                console.log('✅ Inscription réussie:', response.user.username);
            })
        );
    }

    login(username: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
            username,
            password
        }).pipe(
            tap(response => {
                this.handleAuthSuccess(response);
                console.log('✅ Connexion réussie:', response.user.username);
            })
        );
    }

    logout() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('current_user');
        this.currentUser.set(null);
        this.router.navigate(['/login']);
        console.log('🔌 Déconnexion');
    }

    getToken(): string | null {
        return localStorage.getItem('access_token');
    }

    getStoredUser(): AuthUser | null {
        const userStr = localStorage.getItem('current_user');
        return userStr ? JSON.parse(userStr) : null;
    }

    isAuthenticated(): boolean {
        return !!this.getToken() && !!this.currentUser();
    }

    private handleAuthSuccess(response: AuthResponse) {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('current_user', JSON.stringify(response.user));
        this.currentUser.set(response.user);
    }
}

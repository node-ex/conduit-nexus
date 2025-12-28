import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { User, UserResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly API_URL = '/api';
  private currentUserSignal = signal<User | null>(null);

  currentUser = computed(() => this.currentUserSignal());
  isAuthenticated = computed(() => !!this.currentUserSignal());

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      try {
        this.currentUserSignal.set(JSON.parse(user));
      } catch {
        this.logout();
      }
    }
  }

  private saveUserToStorage(user: User): void {
    localStorage.setItem('token', user.token);
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  register(username: string, email: string, password: string): Observable<UserResponse> {
    return this.http
      .post<UserResponse>(`${this.API_URL}/users`, {
        user: { username, email, password },
      })
      .pipe(
        tap((response) => this.saveUserToStorage(response.user)),
        catchError((error) => throwError(() => error)),
      );
  }

  login(email: string, password: string): Observable<UserResponse> {
    return this.http
      .post<UserResponse>(`${this.API_URL}/users/login`, {
        user: { email, password },
      })
      .pipe(
        tap((response) => this.saveUserToStorage(response.user)),
        catchError((error) => throwError(() => error)),
      );
  }

  getCurrentUser(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.API_URL}/user`).pipe(
      tap((response) => this.saveUserToStorage(response.user)),
      catchError((error) => throwError(() => error)),
    );
  }

  updateUser(data: Partial<User & { password?: string }>): Observable<UserResponse> {
    return this.http
      .put<UserResponse>(`${this.API_URL}/user`, { user: data })
      .pipe(
        tap((response) => this.saveUserToStorage(response.user)),
        catchError((error) => throwError(() => error)),
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSignal.set(null);
    this.router.navigate(['/']);
  }
}

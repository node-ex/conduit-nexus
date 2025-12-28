import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="container page">
        <div class="row">
          <div class="col-md-6 offset-md-3 col-xs-12">
            <h1 class="text-xs-center">Sign up</h1>
            <p class="text-xs-center">
              <a routerLink="/login">Have an account?</a>
            </p>

            @if (errors().length > 0) {
              <ul class="error-messages">
                @for (error of errors(); track error) {
                  <li>{{ error }}</li>
                }
              </ul>
            }

            <form (ngSubmit)="onSubmit()">
              <fieldset class="form-group">
                <input
                  class="form-control form-control-lg"
                  type="text"
                  placeholder="Username"
                  [(ngModel)]="username"
                  name="username"
                  [disabled]="submitting()"
                />
              </fieldset>
              <fieldset class="form-group">
                <input
                  class="form-control form-control-lg"
                  type="email"
                  placeholder="Email"
                  [(ngModel)]="email"
                  name="email"
                  [disabled]="submitting()"
                />
              </fieldset>
              <fieldset class="form-group">
                <input
                  class="form-control form-control-lg"
                  type="password"
                  placeholder="Password"
                  [(ngModel)]="password"
                  name="password"
                  [disabled]="submitting()"
                />
              </fieldset>
              <button class="btn btn-lg btn-primary pull-xs-right" type="submit" [disabled]="submitting()">
                Sign up
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  username = '';
  email = '';
  password = '';
  errors = signal<string[]>([]);
  submitting = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  onSubmit(): void {
    this.errors.set([]);
    this.submitting.set(true);

    this.authService.register(this.username, this.email, this.password).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.submitting.set(false);
        if (err.error?.errors) {
          const errorMessages: string[] = [];
          Object.entries(err.error.errors).forEach(([key, value]) => {
            if (Array.isArray(value)) {
              value.forEach((msg) => errorMessages.push(`${key} ${msg}`));
            }
          });
          this.errors.set(errorMessages);
        } else {
          this.errors.set(['An error occurred. Please try again.']);
        }
      },
    });
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="settings-page">
      <div class="container page">
        <div class="row">
          <div class="col-md-6 offset-md-3 col-xs-12">
            <h1 class="text-xs-center">Your Settings</h1>

            @if (errors().length > 0) {
              <ul class="error-messages">
                @for (error of errors(); track error) {
                  <li>{{ error }}</li>
                }
              </ul>
            }

            <form (ngSubmit)="onSubmit()">
              <fieldset>
                <fieldset class="form-group">
                  <input
                    class="form-control"
                    type="text"
                    placeholder="URL of profile picture"
                    [(ngModel)]="image"
                    name="image"
                    [disabled]="submitting()"
                  />
                </fieldset>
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
                  <textarea
                    class="form-control form-control-lg"
                    rows="8"
                    placeholder="Short bio about you"
                    [(ngModel)]="bio"
                    name="bio"
                    [disabled]="submitting()"
                  ></textarea>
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
                    placeholder="New Password"
                    [(ngModel)]="password"
                    name="password"
                    [disabled]="submitting()"
                  />
                </fieldset>
                <button class="btn btn-lg btn-primary pull-xs-right" type="submit" [disabled]="submitting()">
                  Update Settings
                </button>
              </fieldset>
            </form>
            <hr />
            <button class="btn btn-outline-danger" (click)="logout()">
              Or click here to logout.
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class SettingsComponent implements OnInit {
  image = '';
  username = '';
  bio = '';
  email = '';
  password = '';
  errors = signal<string[]>([]);
  submitting = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.image = user.image || '';
      this.username = user.username;
      this.bio = user.bio || '';
      this.email = user.email;
    }
  }

  onSubmit(): void {
    this.errors.set([]);
    this.submitting.set(true);

    const data: { image?: string; username?: string; bio?: string; email?: string; password?: string } = {};
    if (this.image) data.image = this.image;
    if (this.username) data.username = this.username;
    if (this.bio) data.bio = this.bio;
    if (this.email) data.email = this.email;
    if (this.password) data.password = this.password;

    this.authService.updateUser(data).subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigate(['/profile', this.username]);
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

  logout(): void {
    this.authService.logout();
  }
}

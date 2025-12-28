import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ArticlesService } from '../../services/articles.service';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="editor-page">
      <div class="container page">
        <div class="row">
          <div class="col-md-10 offset-md-1 col-xs-12">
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
                    type="text"
                    class="form-control form-control-lg"
                    placeholder="Article Title"
                    [(ngModel)]="title"
                    name="title"
                    [disabled]="submitting()"
                  />
                </fieldset>
                <fieldset class="form-group">
                  <input
                    type="text"
                    class="form-control"
                    placeholder="What's this article about?"
                    [(ngModel)]="description"
                    name="description"
                    [disabled]="submitting()"
                  />
                </fieldset>
                <fieldset class="form-group">
                  <textarea
                    class="form-control"
                    rows="8"
                    placeholder="Write your article (in markdown)"
                    [(ngModel)]="body"
                    name="body"
                    [disabled]="submitting()"
                  ></textarea>
                </fieldset>
                <fieldset class="form-group">
                  <input
                    type="text"
                    class="form-control"
                    placeholder="Enter tags (comma separated)"
                    [(ngModel)]="tagsInput"
                    name="tags"
                    [disabled]="submitting()"
                  />
                  <div class="tag-list">
                    @for (tag of tagList(); track tag) {
                      <span class="tag-default tag-pill">
                        <i class="ion-close-round" (click)="removeTag(tag)"></i>
                        {{ tag }}
                      </span>
                    }
                  </div>
                </fieldset>
                <button class="btn btn-lg pull-xs-right btn-primary" type="submit" [disabled]="submitting()">
                  {{ isEditing() ? 'Update' : 'Publish' }} Article
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class EditorComponent implements OnInit {
  title = '';
  description = '';
  body = '';
  tagsInput = '';
  tagList = signal<string[]>([]);
  errors = signal<string[]>([]);
  submitting = signal(false);
  isEditing = signal(false);
  private slug: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articlesService: ArticlesService,
  ) {}

  ngOnInit(): void {
    this.slug = this.route.snapshot.paramMap.get('slug');
    if (this.slug) {
      this.isEditing.set(true);
      this.loadArticle(this.slug);
    }
  }

  removeTag(tag: string): void {
    this.tagList.update((tags) => tags.filter((t) => t !== tag));
  }

  onSubmit(): void {
    this.errors.set([]);
    this.submitting.set(true);

    const tags = this.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    const allTags = [...new Set([...this.tagList(), ...tags])];

    if (this.isEditing() && this.slug) {
      this.articlesService
        .updateArticle(this.slug, {
          title: this.title,
          description: this.description,
          body: this.body,
        })
        .subscribe({
          next: (res) => {
            this.router.navigate(['/article', res.article.slug]);
          },
          error: (err) => {
            this.handleError(err);
          },
        });
    } else {
      this.articlesService
        .createArticle({
          title: this.title,
          description: this.description,
          body: this.body,
          tagList: allTags,
        })
        .subscribe({
          next: (res) => {
            this.router.navigate(['/article', res.article.slug]);
          },
          error: (err) => {
            this.handleError(err);
          },
        });
    }
  }

  private loadArticle(slug: string): void {
    this.articlesService.getArticle(slug).subscribe({
      next: (res) => {
        this.title = res.article.title;
        this.description = res.article.description;
        this.body = res.article.body;
        this.tagList.set(res.article.tagList);
      },
      error: () => {
        this.router.navigate(['/']);
      },
    });
  }

  private handleError(err: { error?: { errors?: Record<string, string[]> } }): void {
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
  }
}

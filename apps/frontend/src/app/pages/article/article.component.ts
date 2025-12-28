import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ArticlesService } from '../../services/articles.service';
import { ProfilesService } from '../../services/profiles.service';
import { AuthService } from '../../services/auth.service';
import { Article, Comment } from '../../models';

@Component({
  selector: 'app-article',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe],
  template: `
    @if (loading()) {
      <div class="article-page">
        <div class="container">Loading...</div>
      </div>
    } @else if (article()) {
      <div class="article-page">
        <div class="banner">
          <div class="container">
            <h1>{{ article()!.title }}</h1>

            <div class="article-meta">
              <a [routerLink]="['/profile', article()!.author.username]">
                <img [src]="article()!.author.image || 'https://api.realworld.io/images/smiley-cyrus.jpeg'" />
              </a>
              <div class="info">
                <a [routerLink]="['/profile', article()!.author.username]" class="author">{{ article()!.author.username }}</a>
                <span class="date">{{ article()!.createdAt | date:'longDate' }}</span>
              </div>
              @if (isAuthor()) {
                <a class="btn btn-sm btn-outline-secondary" [routerLink]="['/editor', article()!.slug]">
                  <i class="ion-edit"></i> Edit Article
                </a>
                &nbsp;
                <button class="btn btn-sm btn-outline-danger" (click)="deleteArticle()">
                  <i class="ion-trash-a"></i> Delete Article
                </button>
              } @else {
                <button class="btn btn-sm" [class.btn-secondary]="article()!.author.following" [class.btn-outline-secondary]="!article()!.author.following" (click)="toggleFollow()">
                  <i class="ion-plus-round"></i>
                  {{ article()!.author.following ? 'Unfollow' : 'Follow' }} {{ article()!.author.username }}
                </button>
                &nbsp;
                <button class="btn btn-sm" [class.btn-primary]="article()!.favorited" [class.btn-outline-primary]="!article()!.favorited" (click)="toggleFavorite()">
                  <i class="ion-heart"></i>
                  {{ article()!.favorited ? 'Unfavorite' : 'Favorite' }} Article ({{ article()!.favoritesCount }})
                </button>
              }
            </div>
          </div>
        </div>

        <div class="container page">
          <div class="row article-content">
            <div class="col-md-12">
              <p>{{ article()!.body }}</p>
              @if (article()!.tagList.length > 0) {
                <ul class="tag-list">
                  @for (tag of article()!.tagList; track tag) {
                    <li class="tag-default tag-pill tag-outline">{{ tag }}</li>
                  }
                </ul>
              }
            </div>
          </div>

          <hr />

          <div class="row">
            <div class="col-xs-12 col-md-8 offset-md-2">
              @if (authService.isAuthenticated()) {
                <form class="card comment-form" (ngSubmit)="addComment()">
                  <div class="card-block">
                    <textarea class="form-control" placeholder="Write a comment..." rows="3" [(ngModel)]="commentBody" name="commentBody"></textarea>
                  </div>
                  <div class="card-footer">
                    <img [src]="authService.currentUser()?.image || 'https://api.realworld.io/images/smiley-cyrus.jpeg'" class="comment-author-img" />
                    <button class="btn btn-sm btn-primary" type="submit">Post Comment</button>
                  </div>
                </form>
              } @else {
                <p>
                  <a routerLink="/login">Sign in</a> or <a routerLink="/register">sign up</a> to add comments on this article.
                </p>
              }

              @for (comment of comments(); track comment.id) {
                <div class="card">
                  <div class="card-block">
                    <p class="card-text">{{ comment.body }}</p>
                  </div>
                  <div class="card-footer">
                    <a [routerLink]="['/profile', comment.author.username]" class="comment-author">
                      <img [src]="comment.author.image || 'https://api.realworld.io/images/smiley-cyrus.jpeg'" class="comment-author-img" />
                    </a>
                    &nbsp;
                    <a [routerLink]="['/profile', comment.author.username]" class="comment-author">{{ comment.author.username }}</a>
                    <span class="date-posted">{{ comment.createdAt | date:'longDate' }}</span>
                    @if (authService.currentUser()?.username === comment.author.username) {
                      <span class="mod-options">
                        <i class="ion-trash-a" (click)="deleteComment(comment.id)"></i>
                      </span>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ArticleComponent implements OnInit {
  article = signal<Article | null>(null);
  comments = signal<Comment[]>([]);
  loading = signal(true);
  commentBody = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articlesService: ArticlesService,
    private profilesService: ProfilesService,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.loadArticle(slug);
      this.loadComments(slug);
    }
  }

  isAuthor(): boolean {
    return this.authService.currentUser()?.username === this.article()?.author.username;
  }

  toggleFollow(): void {
    if (!this.authService.isAuthenticated() || !this.article()) return;

    const username = this.article()!.author.username;
    if (this.article()!.author.following) {
      this.profilesService.unfollowUser(username).subscribe((res) => {
        this.article.update((a) => (a ? { ...a, author: res.profile } : null));
      });
    } else {
      this.profilesService.followUser(username).subscribe((res) => {
        this.article.update((a) => (a ? { ...a, author: res.profile } : null));
      });
    }
  }

  toggleFavorite(): void {
    if (!this.authService.isAuthenticated() || !this.article()) return;

    if (this.article()!.favorited) {
      this.articlesService.unfavoriteArticle(this.article()!.slug).subscribe((res) => {
        this.article.set(res.article);
      });
    } else {
      this.articlesService.favoriteArticle(this.article()!.slug).subscribe((res) => {
        this.article.set(res.article);
      });
    }
  }

  deleteArticle(): void {
    if (!this.article()) return;
    if (confirm('Are you sure you want to delete this article?')) {
      this.articlesService.deleteArticle(this.article()!.slug).subscribe(() => {
        this.router.navigate(['/']);
      });
    }
  }

  addComment(): void {
    if (!this.article() || !this.commentBody.trim()) return;

    this.articlesService.addComment(this.article()!.slug, this.commentBody).subscribe((res) => {
      this.comments.update((comments) => [res.comment, ...comments]);
      this.commentBody = '';
    });
  }

  deleteComment(commentId: number): void {
    if (!this.article()) return;

    this.articlesService.deleteComment(this.article()!.slug, commentId).subscribe(() => {
      this.comments.update((comments) => comments.filter((c) => c.id !== commentId));
    });
  }

  private loadArticle(slug: string): void {
    this.articlesService.getArticle(slug).subscribe({
      next: (res) => {
        this.article.set(res.article);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/']);
      },
    });
  }

  private loadComments(slug: string): void {
    this.articlesService.getComments(slug).subscribe({
      next: (res) => this.comments.set(res.comments),
    });
  }
}

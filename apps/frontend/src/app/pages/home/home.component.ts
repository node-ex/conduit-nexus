import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ArticlesService } from '../../services/articles.service';
import { TagsService } from '../../services/tags.service';
import { AuthService } from '../../services/auth.service';
import { Article } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="home-page">
      <div class="banner">
        <div class="container">
          <h1 class="logo-font">conduit</h1>
          <p>A place to share your knowledge.</p>
        </div>
      </div>

      <div class="container page">
        <div class="row">
          <div class="col-md-9">
            <div class="feed-toggle">
              <ul class="nav nav-pills outline-active">
                @if (authService.isAuthenticated()) {
                  <li class="nav-item">
                    <a class="nav-link" [class.active]="feedType() === 'feed'" (click)="setFeed('feed')" href="javascript:void(0)">Your Feed</a>
                  </li>
                }
                <li class="nav-item">
                  <a class="nav-link" [class.active]="feedType() === 'global'" (click)="setFeed('global')" href="javascript:void(0)">Global Feed</a>
                </li>
                @if (selectedTag()) {
                  <li class="nav-item">
                    <a class="nav-link active" href="javascript:void(0)">
                      <i class="ion-pound"></i> {{ selectedTag() }}
                    </a>
                  </li>
                }
              </ul>
            </div>

            @if (loading()) {
              <div class="article-preview">Loading articles...</div>
            } @else if (articles().length === 0) {
              <div class="article-preview">No articles are here... yet.</div>
            } @else {
              @for (article of articles(); track article.slug) {
                <div class="article-preview">
                  <div class="article-meta">
                    <a [routerLink]="['/profile', article.author.username]">
                      <img [src]="article.author.image || 'https://api.realworld.io/images/smiley-cyrus.jpeg'" />
                    </a>
                    <div class="info">
                      <a [routerLink]="['/profile', article.author.username]" class="author">{{ article.author.username }}</a>
                      <span class="date">{{ article.createdAt | date:'longDate' }}</span>
                    </div>
                    <button class="btn btn-sm pull-xs-right" [class.btn-primary]="article.favorited" [class.btn-outline-primary]="!article.favorited" (click)="toggleFavorite(article)">
                      <i class="ion-heart"></i> {{ article.favoritesCount }}
                    </button>
                  </div>
                  <a [routerLink]="['/article', article.slug]" class="preview-link">
                    <h1>{{ article.title }}</h1>
                    <p>{{ article.description }}</p>
                    <span>Read more...</span>
                    @if (article.tagList.length > 0) {
                      <ul class="tag-list">
                        @for (tag of article.tagList; track tag) {
                          <li class="tag-default tag-pill tag-outline">{{ tag }}</li>
                        }
                      </ul>
                    }
                  </a>
                </div>
              }
            }

            @if (totalPages() > 1) {
              <nav>
                <ul class="pagination">
                  @for (page of pages(); track page) {
                    <li class="page-item" [class.active]="page === currentPage()">
                      <a class="page-link" href="javascript:void(0)" (click)="goToPage(page)">{{ page }}</a>
                    </li>
                  }
                </ul>
              </nav>
            }
          </div>

          <div class="col-md-3">
            <div class="sidebar">
              <p>Popular Tags</p>
              @if (tagsLoading()) {
                <span>Loading tags...</span>
              } @else if (tags().length === 0) {
                <span>No tags yet</span>
              } @else {
                <div class="tag-list">
                  @for (tag of tags(); track tag) {
                    <a href="javascript:void(0)" class="tag-pill tag-default" (click)="filterByTag(tag)">{{ tag }}</a>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class HomeComponent implements OnInit {
  articles = signal<Article[]>([]);
  tags = signal<string[]>([]);
  loading = signal(true);
  tagsLoading = signal(true);
  feedType = signal<'global' | 'feed' | 'tag'>('global');
  selectedTag = signal<string | null>(null);
  currentPage = signal(1);
  totalPages = signal(1);
  articlesCount = signal(0);
  private readonly limit = 10;

  constructor(
    private articlesService: ArticlesService,
    private tagsService: TagsService,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadArticles();
    this.loadTags();
  }

  setFeed(type: 'global' | 'feed'): void {
    this.feedType.set(type);
    this.selectedTag.set(null);
    this.currentPage.set(1);
    this.loadArticles();
  }

  filterByTag(tag: string): void {
    this.feedType.set('tag');
    this.selectedTag.set(tag);
    this.currentPage.set(1);
    this.loadArticles();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadArticles();
  }

  toggleFavorite(article: Article): void {
    if (!this.authService.isAuthenticated()) return;

    if (article.favorited) {
      this.articlesService.unfavoriteArticle(article.slug).subscribe((res) => {
        this.updateArticleInList(res.article);
      });
    } else {
      this.articlesService.favoriteArticle(article.slug).subscribe((res) => {
        this.updateArticleInList(res.article);
      });
    }
  }

  private updateArticleInList(updated: Article): void {
    this.articles.update((articles) =>
      articles.map((a) => (a.slug === updated.slug ? updated : a)),
    );
  }

  private loadArticles(): void {
    this.loading.set(true);
    const offset = (this.currentPage() - 1) * this.limit;

    if (this.feedType() === 'feed' && this.authService.isAuthenticated()) {
      this.articlesService.getFeed({ limit: this.limit, offset }).subscribe({
        next: (res) => {
          this.articles.set(res.articles);
          this.articlesCount.set(res.articlesCount);
          this.totalPages.set(Math.ceil(res.articlesCount / this.limit));
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    } else {
      const params: { tag?: string; limit: number; offset: number } = { limit: this.limit, offset };
      if (this.selectedTag()) {
        params.tag = this.selectedTag()!;
      }
      this.articlesService.getArticles(params).subscribe({
        next: (res) => {
          this.articles.set(res.articles);
          this.articlesCount.set(res.articlesCount);
          this.totalPages.set(Math.ceil(res.articlesCount / this.limit));
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    }
  }

  private loadTags(): void {
    this.tagsService.getTags().subscribe({
      next: (res) => {
        this.tags.set(res.tags);
        this.tagsLoading.set(false);
      },
      error: () => this.tagsLoading.set(false),
    });
  }

  pages(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ProfilesService } from '../../services/profiles.service';
import { ArticlesService } from '../../services/articles.service';
import { AuthService } from '../../services/auth.service';
import { Profile, Article } from '../../models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    @if (loading()) {
      <div class="profile-page">
        <div class="container">Loading...</div>
      </div>
    } @else if (profile()) {
      <div class="profile-page">
        <div class="user-info">
          <div class="container">
            <div class="row">
              <div class="col-xs-12 col-md-10 offset-md-1">
                <img [src]="profile()!.image || 'https://api.realworld.io/images/smiley-cyrus.jpeg'" class="user-img" />
                <h4>{{ profile()!.username }}</h4>
                <p>{{ profile()!.bio }}</p>
                @if (isOwnProfile()) {
                  <a class="btn btn-sm btn-outline-secondary action-btn" routerLink="/settings">
                    <i class="ion-gear-a"></i> Edit Profile Settings
                  </a>
                } @else {
                  <button class="btn btn-sm action-btn" [class.btn-secondary]="profile()!.following" [class.btn-outline-secondary]="!profile()!.following" (click)="toggleFollow()">
                    <i class="ion-plus-round"></i>
                    {{ profile()!.following ? 'Unfollow' : 'Follow' }} {{ profile()!.username }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>

        <div class="container">
          <div class="row">
            <div class="col-xs-12 col-md-10 offset-md-1">
              <div class="articles-toggle">
                <ul class="nav nav-pills outline-active">
                  <li class="nav-item">
                    <a class="nav-link" [class.active]="activeTab() === 'articles'" (click)="setTab('articles')" href="javascript:void(0)">My Articles</a>
                  </li>
                  <li class="nav-item">
                    <a class="nav-link" [class.active]="activeTab() === 'favorites'" (click)="setTab('favorites')" href="javascript:void(0)">Favorited Articles</a>
                  </li>
                </ul>
              </div>

              @if (articlesLoading()) {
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
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProfileComponent implements OnInit {
  profile = signal<Profile | null>(null);
  articles = signal<Article[]>([]);
  loading = signal(true);
  articlesLoading = signal(true);
  activeTab = signal<'articles' | 'favorites'>('articles');
  private username = '';

  constructor(
    private route: ActivatedRoute,
    private profilesService: ProfilesService,
    private articlesService: ArticlesService,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.username = params.get('username') || '';
      if (this.username) {
        this.loadProfile();
        this.loadArticles();
      }
    });
  }

  isOwnProfile(): boolean {
    return this.authService.currentUser()?.username === this.profile()?.username;
  }

  setTab(tab: 'articles' | 'favorites'): void {
    this.activeTab.set(tab);
    this.loadArticles();
  }

  toggleFollow(): void {
    if (!this.authService.isAuthenticated() || !this.profile()) return;

    if (this.profile()!.following) {
      this.profilesService.unfollowUser(this.username).subscribe((res) => {
        this.profile.set(res.profile);
      });
    } else {
      this.profilesService.followUser(this.username).subscribe((res) => {
        this.profile.set(res.profile);
      });
    }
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

  private loadProfile(): void {
    this.loading.set(true);
    this.profilesService.getProfile(this.username).subscribe({
      next: (res) => {
        this.profile.set(res.profile);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private loadArticles(): void {
    this.articlesLoading.set(true);
    const params =
      this.activeTab() === 'favorites'
        ? { favorited: this.username }
        : { author: this.username };

    this.articlesService.getArticles(params).subscribe({
      next: (res) => {
        this.articles.set(res.articles);
        this.articlesLoading.set(false);
      },
      error: () => this.articlesLoading.set(false),
    });
  }
}

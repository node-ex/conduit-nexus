import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ArticlesResponse,
  ArticleResponse,
  CommentsResponse,
  CommentResponse,
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class ArticlesService {
  private readonly API_URL = '/api';

  constructor(private http: HttpClient) {}

  getArticles(params: {
    tag?: string;
    author?: string;
    favorited?: string;
    limit?: number;
    offset?: number;
  }): Observable<ArticlesResponse> {
    let httpParams = new HttpParams();
    if (params.tag) httpParams = httpParams.set('tag', params.tag);
    if (params.author) httpParams = httpParams.set('author', params.author);
    if (params.favorited) httpParams = httpParams.set('favorited', params.favorited);
    if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params.offset) httpParams = httpParams.set('offset', params.offset.toString());

    return this.http.get<ArticlesResponse>(`${this.API_URL}/articles`, { params: httpParams });
  }

  getFeed(params: { limit?: number; offset?: number }): Observable<ArticlesResponse> {
    let httpParams = new HttpParams();
    if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params.offset) httpParams = httpParams.set('offset', params.offset.toString());

    return this.http.get<ArticlesResponse>(`${this.API_URL}/articles/feed`, { params: httpParams });
  }

  getArticle(slug: string): Observable<ArticleResponse> {
    return this.http.get<ArticleResponse>(`${this.API_URL}/articles/${slug}`);
  }

  createArticle(article: {
    title: string;
    description: string;
    body: string;
    tagList?: string[];
  }): Observable<ArticleResponse> {
    return this.http.post<ArticleResponse>(`${this.API_URL}/articles`, { article });
  }

  updateArticle(
    slug: string,
    article: { title?: string; description?: string; body?: string },
  ): Observable<ArticleResponse> {
    return this.http.put<ArticleResponse>(`${this.API_URL}/articles/${slug}`, { article });
  }

  deleteArticle(slug: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/articles/${slug}`);
  }

  favoriteArticle(slug: string): Observable<ArticleResponse> {
    return this.http.post<ArticleResponse>(`${this.API_URL}/articles/${slug}/favorite`, {});
  }

  unfavoriteArticle(slug: string): Observable<ArticleResponse> {
    return this.http.delete<ArticleResponse>(`${this.API_URL}/articles/${slug}/favorite`);
  }

  getComments(slug: string): Observable<CommentsResponse> {
    return this.http.get<CommentsResponse>(`${this.API_URL}/articles/${slug}/comments`);
  }

  addComment(slug: string, body: string): Observable<CommentResponse> {
    return this.http.post<CommentResponse>(`${this.API_URL}/articles/${slug}/comments`, {
      comment: { body },
    });
  }

  deleteComment(slug: string, commentId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/articles/${slug}/comments/${commentId}`);
  }
}

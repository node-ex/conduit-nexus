import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TagsResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class TagsService {
  private readonly API_URL = '/api';

  constructor(private http: HttpClient) {}

  getTags(): Observable<TagsResponse> {
    return this.http.get<TagsResponse>(`${this.API_URL}/tags`);
  }
}

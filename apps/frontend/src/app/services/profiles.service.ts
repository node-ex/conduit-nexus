import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProfileResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class ProfilesService {
  private readonly API_URL = '/api';

  constructor(private http: HttpClient) {}

  getProfile(username: string): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.API_URL}/profiles/${username}`);
  }

  followUser(username: string): Observable<ProfileResponse> {
    return this.http.post<ProfileResponse>(`${this.API_URL}/profiles/${username}/follow`, {});
  }

  unfollowUser(username: string): Observable<ProfileResponse> {
    return this.http.delete<ProfileResponse>(`${this.API_URL}/profiles/${username}/follow`);
  }
}

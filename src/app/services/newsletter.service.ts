import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { NewsletterSubscription } from '../models/newsletter.model';

@Injectable({ providedIn: 'root' })
export class NewsletterService {
  private readonly http = inject(HttpClient);

  subscribe(subscription: NewsletterSubscription) {
    return firstValueFrom(this.http.post<{ ok: true }>('/api/newsletter', subscription));
  }
}
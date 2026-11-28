import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { SubscribeDto } from '../dtos/subscribe.dto';
import { SubscriberRepository } from '../repositories/subscriber.repository';

@Injectable()
export class NewsletterService {
  constructor(private readonly subscribers: SubscriberRepository) {}

  async subscribe(body: unknown) {
    const request = SubscribeDto.parse(body);
    if (process.env['NODE_ENV'] === 'production' && process.env['NEWSLETTER_ENABLED'] !== 'true') {
      throw new ServiceUnavailableException('El boletín todavía no está abierto.');
    }
    if (request) {
      await this.subscribers.insert({
        email: request.email,
        consentVersion: 'newsletter-v1',
        subscribedAt: new Date().toISOString(),
      });
    }
    return { ok: true };
  }
}

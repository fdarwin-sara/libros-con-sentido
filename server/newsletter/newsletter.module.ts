import { Module } from '@nestjs/common';
import { NewsletterController } from './controllers/newsletter.controller';
import { NewsletterService } from './services/newsletter.service';
import { SubscriberRepository } from './repositories/subscriber.repository';

@Module({
  controllers: [NewsletterController],
  providers: [NewsletterService, SubscriberRepository],
})
export class NewsletterModule {}

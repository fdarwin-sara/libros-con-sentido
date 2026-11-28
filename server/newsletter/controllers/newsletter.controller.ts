import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { NewsletterService } from '../services/newsletter.service';

@Controller('newsletter')
export class NewsletterController {
  constructor(private readonly newsletter: NewsletterService) {}

  @Post()
  @HttpCode(200)
  subscribe(@Body() body: unknown) {
    return this.newsletter.subscribe(body);
  }
}

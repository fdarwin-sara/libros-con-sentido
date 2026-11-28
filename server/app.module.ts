import { Controller, Get, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { SkipThrottle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { NewsletterModule } from './newsletter/newsletter.module';

@Controller('health')
class HealthController {
  @Get()
  @SkipThrottle()
  health() {
    return { ok: true };
  }
}

@Module({
  imports: [NewsletterModule, ThrottlerModule.forRoot([{ ttl: 60_000, limit: 8 }])],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}

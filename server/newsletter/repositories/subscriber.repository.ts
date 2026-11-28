import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { createSubscriberStore } from './subscriber.store';
import { Subscriber } from '../entities/subscriber.entity';

@Injectable()
export class SubscriberRepository implements OnModuleDestroy {
  private readonly store = createSubscriberStore();

  insert(subscriber: Subscriber) {
    return this.store.insert(subscriber);
  }

  async onModuleDestroy() {
    await this.store.close();
  }
}

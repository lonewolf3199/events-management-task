import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { CategoriesCacheService } from './category-cache.service';
@Module({
  controllers: [EventsController],
  providers: [CategoriesCacheService, EventsService]
})
export class EventsModule { }
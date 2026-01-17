import { Module } from '@nestjs/common';
import { EventsModule } from './events/events.module';
import { DbModule } from './db/db.module';
@Module({
  imports: [DbModule, EventsModule],
})
export class AppModule { }
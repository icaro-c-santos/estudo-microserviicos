import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ServicesModule } from './services/services.module';

@Module({
  imports: [ServicesModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}

/** Root module: global configuration and feature modules (health + translate). */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller';
import { TranslateModule } from './translate/translate.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TranslateModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
/** Translate feature: controller + OCR + Azure translation services. */
import { Module } from '@nestjs/common';
import { TranslateController } from './translate.controller';
import { TranslateService } from './translate.service';
import { OcrService } from './ocr.service';
import { TranslationService } from './translation.service';

@Module({
  controllers: [TranslateController],
  providers: [TranslateService, OcrService, TranslationService],
})
export class TranslateModule {}
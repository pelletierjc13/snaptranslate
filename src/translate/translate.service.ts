/** Runs OCR on the uploaded image buffer, then Azure Translator (auto-detect → target). */
import { Injectable } from '@nestjs/common';
import { OcrService } from './ocr.service';
import { TranslationService } from './translation.service';

@Injectable()
export class TranslateService {
  constructor(
    private readonly ocrService: OcrService,
    private readonly translationService: TranslationService,
  ) {}

  async translateImage(file: Express.Multer.File, targetLanguage: string) {
    const extractedText = await this.ocrService.extractTextFromImage(file);

    if (!extractedText || !extractedText.trim()) {
      return {
        extractedText: '',
        translatedText: '',
        detectedLanguage: 'unknown',
        detectionConfidence: null,
        targetLanguage,
      };
    }

    const translationResult =
      await this.translationService.translateTextAuto(
        extractedText,
        targetLanguage,
      );

    return {
      extractedText,
      translatedText: translationResult.translatedText,
      detectedLanguage: translationResult.detectedLanguage,
      detectionConfidence: translationResult.confidence,
      targetLanguage,
    };
  }
}
/** Calls Azure Translator REST API v3 (single-segment translate, auto-detect source). */
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { randomUUID } from 'crypto';

type AzureTranslateResponse = Array<{
  detectedLanguage?: {
    language: string;
    score: number;
  };
  translations?: Array<{
    text: string;
    to: string;
  }>;
}>;

@Injectable()
export class TranslationService {
  constructor(private readonly configService: ConfigService) {}

  async translateTextAuto(
    text: string,
    targetLanguage: string,
  ): Promise<{
    translatedText: string;
    detectedLanguage: string;
    confidence: number | null;
  }> {
    if (!text.trim()) {
      return {
        translatedText: '',
        detectedLanguage: 'unknown',
        confidence: null,
      };
    }

    const key = this.configService.get<string>('AZURE_TRANSLATOR_KEY');
    const endpoint =
      this.configService.get<string>('AZURE_TRANSLATOR_ENDPOINT') ||
      'https://api.cognitive.microsofttranslator.com';
    const region = this.configService.get<string>('AZURE_TRANSLATOR_REGION');

    if (!key) {
      throw new InternalServerErrorException(
        'AZURE_TRANSLATOR_KEY est manquante dans le fichier .env',
      );
    }

    if (!region) {
      throw new InternalServerErrorException(
        'AZURE_TRANSLATOR_REGION est manquante dans le fichier .env',
      );
    }

    try {
      const url = `${endpoint}/translate`;

      const response = await axios.post<AzureTranslateResponse>(
        url,
        [{ Text: text }],
        {
          params: {
            'api-version': '3.0',
            to: targetLanguage,
          },
          headers: {
            'Ocp-Apim-Subscription-Key': key,
            'Ocp-Apim-Subscription-Region': region,
            'Content-Type': 'application/json; charset=UTF-8',
            'X-ClientTraceId': randomUUID(),
          },
        },
      );

      const result = response.data?.[0];

      return {
        translatedText: result?.translations?.[0]?.text || '',
        detectedLanguage: result?.detectedLanguage?.language || 'unknown',
        confidence: result?.detectedLanguage?.score ?? null,
      };
    } catch (error: any) {
      console.error(
        'Azure Translator error:',
        error?.response?.data || error.message,
      );

      throw new InternalServerErrorException(
        'Erreur lors de la traduction avec Azure Translator.',
      );
    }
  }
}
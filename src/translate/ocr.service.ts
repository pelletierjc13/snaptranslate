import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

type AzureReadResponse = {
  readResult?: {
    blocks?: Array<{
      lines?: Array<{
        text?: string;
      }>;
    }>;
  };
};

@Injectable()
export class OcrService {
  constructor(private readonly configService: ConfigService) {}

  async extractTextFromImage(file: Express.Multer.File): Promise<string> {
    const endpoint = this.configService.get<string>('AZURE_VISION_ENDPOINT');
    const key = this.configService.get<string>('AZURE_VISION_KEY');

    if (!endpoint) {
      throw new InternalServerErrorException(
        'AZURE_VISION_ENDPOINT est manquante dans le fichier .env',
      );
    }

    if (!key) {
      throw new InternalServerErrorException(
        'AZURE_VISION_KEY est manquante dans le fichier .env',
      );
    }

    try {
      const url = `${endpoint.replace(/\/$/, '')}/computervision/imageanalysis:analyze?api-version=2024-02-01&features=read`;

      const response = await axios.post<AzureReadResponse>(url, file.buffer, {
        headers: {
          'Ocp-Apim-Subscription-Key': key,
          'Content-Type': file.mimetype || 'application/octet-stream',
        },
      });

      const blocks = response.data?.readResult?.blocks ?? [];
      const lines = blocks.flatMap((block) => block.lines ?? []);
      const text = lines
        .map((line) => line.text?.trim())
        .filter((value): value is string => Boolean(value))
        .join('\n')
        .trim();

      return text;
    } catch (error: any) {
      console.error('Azure OCR error:', error?.response?.data || error.message);

      throw new InternalServerErrorException(
        "Erreur lors de l'extraction du texte depuis l'image.",
      );
    }
  }
}
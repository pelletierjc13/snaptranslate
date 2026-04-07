/** Image → text via Tesseract (English model); trim output before translation. */
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createWorker } from 'tesseract.js';

@Injectable()
export class OcrService {
  async extractTextFromImage(file: Express.Multer.File): Promise<string> {
    try {
      const worker = await createWorker('eng');

      const {
        data: { text },
      } = await worker.recognize(file.buffer);

      await worker.terminate();

      return text.trim();
    } catch (error) {
      console.error('OCR error:', error);
      throw new InternalServerErrorException(
        "Erreur lors de l'extraction du texte depuis l'image.",
      );
    }
  }
}
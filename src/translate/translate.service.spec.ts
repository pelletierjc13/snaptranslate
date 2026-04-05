import { Test, TestingModule } from '@nestjs/testing';
import { OcrService } from './ocr.service';
import { TranslationService } from './translation.service';
import { TranslateService } from './translate.service';

/** Orchestrates OCR then Azure translation; dependencies are mocked. */
describe('TranslateService', () => {
  let service: TranslateService;
  let ocr: { extractTextFromImage: jest.Mock };
  let translation: { translateTextAuto: jest.Mock };
  const file = { buffer: Buffer.from('x') } as Express.Multer.File;

  beforeEach(async () => {
    ocr = { extractTextFromImage: jest.fn() };
    translation = { translateTextAuto: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TranslateService,
        { provide: OcrService, useValue: ocr },
        { provide: TranslationService, useValue: translation },
      ],
    }).compile();

    service = module.get<TranslateService>(TranslateService);
  });

  it('returns empty payload when OCR yields no text', async () => {
    ocr.extractTextFromImage.mockResolvedValue('   ');

    const r = await service.translateImage(file, 'fr');

    expect(r).toEqual({
      extractedText: '',
      translatedText: '',
      detectedLanguage: 'unknown',
      detectionConfidence: null,
      targetLanguage: 'fr',
    });
    expect(translation.translateTextAuto).not.toHaveBeenCalled();
  });

  it('calls Azure when OCR returns text', async () => {
    ocr.extractTextFromImage.mockResolvedValue('hello');
    translation.translateTextAuto.mockResolvedValue({
      translatedText: 'bonjour',
      detectedLanguage: 'en',
      confidence: 0.88,
    });

    const r = await service.translateImage(file, 'fr');

    expect(translation.translateTextAuto).toHaveBeenCalledWith('hello', 'fr');
    expect(r).toEqual({
      extractedText: 'hello',
      translatedText: 'bonjour',
      detectedLanguage: 'en',
      detectionConfidence: 0.88,
      targetLanguage: 'fr',
    });
  });
});

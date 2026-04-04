import { Test, TestingModule } from '@nestjs/testing';
import { OcrService } from './ocr.service';
import { TranslationService } from './translation.service';
import { TranslateService } from './translate.service';

describe('TranslateService', () => {
  let service: TranslateService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TranslateService,
        { provide: OcrService, useValue: { extractTextFromImage: jest.fn() } },
        {
          provide: TranslationService,
          useValue: { translateTextAuto: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<TranslateService>(TranslateService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

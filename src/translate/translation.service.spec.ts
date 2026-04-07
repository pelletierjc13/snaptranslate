import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import axios from 'axios';
import { TranslationService } from './translation.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

/** Azure HTTP client is mocked; tests cover config validation and response mapping. */
describe('TranslationService', () => {
  let service: TranslationService;
  let configGet: jest.Mock;

  beforeEach(async () => {
    configGet = jest.fn();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TranslationService,
        { provide: ConfigService, useValue: { get: configGet } },
      ],
    }).compile();

    service = module.get<TranslationService>(TranslationService);
    mockedAxios.post.mockReset();
  });

  it('returns empty result for blank text without calling Azure', async () => {
    configGet.mockReturnValue(undefined);
    const r = await service.translateTextAuto('   ', 'fr');
    expect(r).toEqual({
      translatedText: '',
      detectedLanguage: 'unknown',
      confidence: null,
    });
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it('throws when AZURE_TRANSLATOR_KEY is missing', async () => {
    configGet.mockImplementation((key: string) =>
      key === 'AZURE_TRANSLATOR_REGION' ? 'eastus' : undefined,
    );
    await expect(service.translateTextAuto('hi', 'fr')).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('throws when AZURE_TRANSLATOR_REGION is missing', async () => {
    configGet.mockImplementation((key: string) =>
      key === 'AZURE_TRANSLATOR_KEY' ? 'k' : undefined,
    );
    await expect(service.translateTextAuto('hi', 'fr')).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('maps Azure response fields', async () => {
    configGet.mockImplementation((key: string) => {
      if (key === 'AZURE_TRANSLATOR_KEY') return 'key';
      if (key === 'AZURE_TRANSLATOR_REGION') return 'eastus';
      if (key === 'AZURE_TRANSLATOR_ENDPOINT') return undefined;
      return undefined;
    });
    mockedAxios.post.mockResolvedValue({
      data: [
        {
          detectedLanguage: { language: 'en', score: 0.91 },
          translations: [{ text: 'bonjour', to: 'fr' }],
        },
      ],
    });

    const r = await service.translateTextAuto('hello', 'fr');

    expect(r.translatedText).toBe('bonjour');
    expect(r.detectedLanguage).toBe('en');
    expect(r.confidence).toBe(0.91);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://api.cognitive.microsofttranslator.com/translate',
      [{ Text: 'hello' }],
      expect.objectContaining({
        params: { 'api-version': '3.0', to: 'fr' },
      }),
    );
  });

  it('uses custom endpoint when configured', async () => {
    configGet.mockImplementation((key: string) => {
      if (key === 'AZURE_TRANSLATOR_KEY') return 'key';
      if (key === 'AZURE_TRANSLATOR_REGION') return 'eastus';
      if (key === 'AZURE_TRANSLATOR_ENDPOINT')
        return 'https://custom.example.com';
      return undefined;
    });
    mockedAxios.post.mockResolvedValue({
      data: [
        {
          detectedLanguage: { language: 'en', score: 1 },
          translations: [{ text: 'x', to: 'fr' }],
        },
      ],
    });

    await service.translateTextAuto('a', 'fr');

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://custom.example.com/translate',
      expect.any(Array),
      expect.any(Object),
    );
  });

  it('wraps axios errors as InternalServerErrorException', async () => {
    configGet.mockImplementation((key: string) => {
      if (key === 'AZURE_TRANSLATOR_KEY') return 'key';
      if (key === 'AZURE_TRANSLATOR_REGION') return 'eastus';
      return undefined;
    });
    mockedAxios.post.mockRejectedValue(new Error('network'));

    await expect(service.translateTextAuto('hello', 'fr')).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});

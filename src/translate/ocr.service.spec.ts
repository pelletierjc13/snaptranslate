import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import axios from 'axios';
import { OcrService } from './ocr.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('OcrService', () => {
  let service: OcrService;
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    configService = {
      get: jest.fn((key: string) => {
        switch (key) {
          case 'AZURE_VISION_ENDPOINT':
            return 'https://snaptranslate-vision.cognitiveservices.azure.com';
          case 'AZURE_VISION_KEY':
            return 'fake-key';
          default:
            return undefined;
        }
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OcrService,
        {
          provide: ConfigService,
          useValue: configService,
        },
      ],
    }).compile();

    service = module.get<OcrService>(OcrService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns extracted text from Azure OCR response', async () => {
    mockedAxios.post.mockResolvedValue({
      data: {
        readResult: {
          blocks: [
            {
              lines: [{ text: 'Bonjour' }, { text: 'le monde' }],
            },
          ],
        },
      },
    });

    const file = {
      buffer: Buffer.from('fake-image'),
      mimetype: 'image/png',
    } as Express.Multer.File;

    const text = await service.extractTextFromImage(file);

    expect(text).toBe('Bonjour\nle monde');
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://snaptranslate-vision.cognitiveservices.azure.com/computervision/imageanalysis:analyze?api-version=2024-02-01&features=read',
      file.buffer,
      {
        headers: {
          'Ocp-Apim-Subscription-Key': 'fake-key',
          'Content-Type': 'image/png',
        },
      },
    );
  });

  it('returns empty string when Azure OCR finds no text', async () => {
    mockedAxios.post.mockResolvedValue({
      data: {
        readResult: {
          blocks: [],
        },
      },
    });

    const text = await service.extractTextFromImage({
      buffer: Buffer.from('fake'),
      mimetype: 'image/jpeg',
    } as Express.Multer.File);

    expect(text).toBe('');
  });

  it('throws if AZURE_VISION_ENDPOINT is missing', async () => {
    configService.get.mockImplementation((key: string) => {
      if (key === 'AZURE_VISION_ENDPOINT') return undefined;
      if (key === 'AZURE_VISION_KEY') return 'fake-key';
      return undefined;
    });

    await expect(
      service.extractTextFromImage({
        buffer: Buffer.from('fake'),
        mimetype: 'image/png',
      } as Express.Multer.File),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('throws if AZURE_VISION_KEY is missing', async () => {
    configService.get.mockImplementation((key: string) => {
      if (key === 'AZURE_VISION_ENDPOINT') {
        return 'https://snaptranslate-vision.cognitiveservices.azure.com';
      }
      if (key === 'AZURE_VISION_KEY') return undefined;
      return undefined;
    });

    await expect(
      service.extractTextFromImage({
        buffer: Buffer.from('fake'),
        mimetype: 'image/png',
      } as Express.Multer.File),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('maps Azure OCR errors to InternalServerErrorException', async () => {
    mockedAxios.post.mockRejectedValue({
      response: {
        data: {
          error: {
            code: '500',
            message: 'Azure OCR failed',
          },
        },
      },
    });

    await expect(
      service.extractTextFromImage({
        buffer: Buffer.from('fake'),
        mimetype: 'image/png',
      } as Express.Multer.File),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
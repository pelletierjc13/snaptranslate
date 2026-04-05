import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { OcrService } from './../src/translate/ocr.service';
import { TranslationService } from './../src/translate/translation.service';

/** 1×1 transparent PNG (valid image/* for multipart tests). */
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

describe('App (e2e)', () => {
  describe('public routes', () => {
    let app: INestApplication<App>;

    beforeEach(async () => {
      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

      app = moduleFixture.createNestApplication();
      await app.init();
    });

    afterEach(async () => {
      await app.close();
    });

    it('GET / returns API metadata', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect((res) => {
          expect(res.body).toMatchObject({
            service: 'SnapTranslate API',
            endpoints: {
              health: 'GET /health',
              translateImage: 'POST /translate/image',
            },
          });
          expect(typeof res.body.message).toBe('string');
        });
    });

    it('GET /health returns ok', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect({ status: 'ok' });
    });
  });

  describe('POST /translate/image', () => {
    let app: INestApplication<App>;
    const extractTextFromImage = jest.fn();
    const translateTextAuto = jest.fn();

    beforeEach(async () => {
      extractTextFromImage.mockReset();
      translateTextAuto.mockReset();

      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(OcrService)
        .useValue({ extractTextFromImage })
        .overrideProvider(TranslationService)
        .useValue({ translateTextAuto })
        .compile();

      app = moduleFixture.createNestApplication();
      await app.init();
    });

    afterEach(async () => {
      await app.close();
    });

    it('400 when image field is missing', () => {
      return request(app.getHttpServer())
        .post('/translate/image')
        .field('targetLanguage', 'fr')
        .expect(400);
    });

    it('400 when targetLanguage is missing', () => {
      return request(app.getHttpServer())
        .post('/translate/image')
        .attach('image', PNG_1X1, 'x.png')
        .expect(400);
    });

    it('returns empty extraction without calling Azure when OCR is empty', async () => {
      extractTextFromImage.mockResolvedValue('');

      const res = await request(app.getHttpServer())
        .post('/translate/image')
        .field('targetLanguage', 'fr')
        .attach('image', PNG_1X1, 'x.png')
        .expect(200);

      expect(res.body).toEqual({
        extractedText: '',
        translatedText: '',
        detectedLanguage: 'unknown',
        detectionConfidence: null,
        targetLanguage: 'fr',
      });
      expect(translateTextAuto).not.toHaveBeenCalled();
    });

    it('returns translation when OCR returns text', async () => {
      extractTextFromImage.mockResolvedValue('hello');
      translateTextAuto.mockResolvedValue({
        translatedText: 'bonjour',
        detectedLanguage: 'en',
        confidence: 0.9,
      });

      const res = await request(app.getHttpServer())
        .post('/translate/image')
        .field('targetLanguage', 'fr')
        .attach('image', PNG_1X1, 'x.png')
        .expect(200);

      expect(res.body).toEqual({
        extractedText: 'hello',
        translatedText: 'bonjour',
        detectedLanguage: 'en',
        detectionConfidence: 0.9,
        targetLanguage: 'fr',
      });
    });
  });
});

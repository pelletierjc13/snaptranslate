import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { createWorker } from 'tesseract.js';
import { OcrService } from './ocr.service';

jest.mock('tesseract.js');

const mockCreateWorker = createWorker as jest.MockedFunction<typeof createWorker>;

/** Tesseract is mocked; tests assert trimming and error mapping. */
describe('OcrService', () => {
  let service: OcrService;
  let recognize: jest.Mock;
  let terminate: jest.Mock;

  beforeEach(async () => {
    recognize = jest.fn();
    terminate = jest.fn().mockResolvedValue(undefined);
    mockCreateWorker.mockResolvedValue({
      recognize,
      terminate,
    } as never);

    const module: TestingModule = await Test.createTestingModule({
      providers: [OcrService],
    }).compile();

    service = module.get<OcrService>(OcrService);
  });

  afterEach(() => {
    mockCreateWorker.mockReset();
  });

  it('returns trimmed text and terminates worker', async () => {
    recognize.mockResolvedValue({ data: { text: '  hello world  \n' } });

    const text = await service.extractTextFromImage({
      buffer: Buffer.from('fake'),
    } as Express.Multer.File);

    expect(text).toBe('hello world');
    expect(mockCreateWorker).toHaveBeenCalledWith('eng');
    expect(terminate).toHaveBeenCalled();
  });

  it('maps recognition errors to InternalServerErrorException', async () => {
    recognize.mockRejectedValue(new Error('ocr failed'));

    await expect(
      service.extractTextFromImage({
        buffer: Buffer.from('x'),
      } as Express.Multer.File),
    ).rejects.toThrow(InternalServerErrorException);
  });
});

import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TranslateController } from './translate.controller';
import { TranslateService } from './translate.service';

describe('TranslateController', () => {
  let controller: TranslateController;
  let translateImage: jest.Mock;

  beforeEach(async () => {
    translateImage = jest.fn();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TranslateController],
      providers: [
        { provide: TranslateService, useValue: { translateImage } },
      ],
    }).compile();

    controller = module.get<TranslateController>(TranslateController);
  });

  it('rejects when no file', async () => {
    await expect(
      controller.translateImage(undefined as unknown as Express.Multer.File, 'fr'),
    ).rejects.toThrow(BadRequestException);
    expect(translateImage).not.toHaveBeenCalled();
  });

  it('rejects when targetLanguage is missing', async () => {
    const file = { buffer: Buffer.from('') } as Express.Multer.File;
    await expect(
      controller.translateImage(file, undefined as unknown as string),
    ).rejects.toThrow(BadRequestException);
    expect(translateImage).not.toHaveBeenCalled();
  });

  it('delegates to TranslateService', async () => {
    const file = { buffer: Buffer.from('') } as Express.Multer.File;
    translateImage.mockResolvedValue({ ok: true });

    const r = await controller.translateImage(file, 'en');

    expect(translateImage).toHaveBeenCalledWith(file, 'en');
    expect(r).toEqual({ ok: true });
  });
});

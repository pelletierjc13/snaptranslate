/**
 * Accepts multipart field `image` and `targetLanguage`; validates type/size via Multer.
 */
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
  UseFilters,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MulterExceptionFilter } from './multer-exception.filter';
import { TranslateService } from './translate.service';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

@Controller('translate')
export class TranslateController {
  constructor(private readonly translateService: TranslateService) {}

  @Post('image')
  @UseFilters(MulterExceptionFilter)
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: MAX_IMAGE_BYTES },
      fileFilter: (_req, file, cb) => {
        if (!/^image\/(jpeg|png|gif|webp)$/i.test(file.mimetype)) {
          return cb(
            new BadRequestException(
              'Type de fichier non autorisé. Utilisez JPEG, PNG, GIF ou WebP.',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @HttpCode(HttpStatus.OK)
  async translateImage(
    @UploadedFile() file: Express.Multer.File,
    @Body('targetLanguage') targetLanguage: string,
  ) {
    if (!file) {
      throw new BadRequestException('Aucune image envoyée.');
    }

    if (!targetLanguage) {
      throw new BadRequestException('La langue cible est obligatoire.');
    }

    return this.translateService.translateImage(file, targetLanguage);
  }
}
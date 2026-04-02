import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TranslateService } from './translate.service';

@Controller('translate')
export class TranslateController {
  constructor(private readonly translateService: TranslateService) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('image'))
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
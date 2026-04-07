/** Maps Multer errors (e.g. file too large) to French 400 JSON responses. */
import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { MulterError } from 'multer';

const MAX_IMAGE_MB = 10;

@Catch(MulterError)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(exception: MulterError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const message =
      exception.code === 'LIMIT_FILE_SIZE'
        ? `Fichier trop volumineux. Taille maximale : ${MAX_IMAGE_MB} Mo.`
        : "Le fichier envoyé n'a pas pu être traité. Vérifiez le format et la taille.";
    res.status(400).json({
      statusCode: 400,
      message,
      error: 'Bad Request',
    });
  }
}

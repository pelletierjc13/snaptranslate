/** Lightweight routes: API discovery (GET /) and liveness (GET /health). */
import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  root() {
    return {
      service: 'SnapTranslate API',
      message:
        "Ceci est l'API : utilisez POST /translate/image (multipart : image, targetLanguage) pour traduire une image. GET /health pour vérifier que le service répond.",
      endpoints: {
        health: 'GET /health',
        translateImage: 'POST /translate/image',
      },
    };
  }

  @Get('health')
  health() {
    return { status: 'ok' };
  }
}

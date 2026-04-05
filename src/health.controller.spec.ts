import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';

/** Smoke tests for the public JSON entrypoints of the API. */
describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('root() describes the API', () => {
    const body = controller.root();
    expect(body.service).toBe('SnapTranslate API');
    expect(body.endpoints).toEqual({
      health: 'GET /health',
      translateImage: 'POST /translate/image',
    });
    expect(body.message).toContain('POST /translate/image');
  });

  it('health() returns ok status', () => {
    expect(controller.health()).toEqual({ status: 'ok' });
  });
});

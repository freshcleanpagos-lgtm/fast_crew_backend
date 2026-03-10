import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { GetHealthUseCase } from '../../application/use-cases/get-health.use-case';

describe('HealthController', () => {
  let healthController: HealthController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [GetHealthUseCase],
    }).compile();

    healthController = app.get<HealthController>(HealthController);
  });

  it('should return status ok', () => {
    const result = healthController.getHealth();
    expect(result.status).toBe('ok');
    expect(result.service).toBe('fast-crew-backend');
    expect(result.timestamp).toBeDefined();
  });
});

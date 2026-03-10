import { Injectable } from '@nestjs/common';
import { HealthPayload } from '../../domain/health-status.type';

@Injectable()
export class GetHealthUseCase {
  execute(): HealthPayload {
    return {
      status: 'ok',
      service: 'fast-crew-backend',
      timestamp: new Date().toISOString(),
    };
  }
}

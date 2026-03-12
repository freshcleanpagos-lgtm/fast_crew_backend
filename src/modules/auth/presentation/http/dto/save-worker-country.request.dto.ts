import { IsIn } from 'class-validator';
import type { WorkerCountry } from '../../../domain/worker-onboarding.type';

const WORKER_COUNTRIES: WorkerCountry[] = ['CO', 'US'];

export class SaveWorkerCountryRequestDto {
  @IsIn(WORKER_COUNTRIES)
  country!: WorkerCountry;
}

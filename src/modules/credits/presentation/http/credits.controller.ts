import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ListCreditPackagesUseCase } from '../../application/use-cases/list-credit-packages.use-case';
import { ListCreditUsageRulesUseCase } from '../../application/use-cases/list-credit-usage-rules.use-case';
import { ListCreditPackagesQueryDto } from './dto/list-credit-packages.query.dto';

@Controller('credits')
export class CreditsController {
  constructor(
    private readonly listCreditPackagesUseCase: ListCreditPackagesUseCase,
    private readonly listCreditUsageRulesUseCase: ListCreditUsageRulesUseCase,
  ) {}

  @Get('packages')
  @HttpCode(HttpStatus.OK)
  async listPackages(@Query() query: ListCreditPackagesQueryDto) {
    return this.listCreditPackagesUseCase.execute({
      countryCode: query.countryCode,
      currencyCode: query.currencyCode,
    });
  }

  @Get('usage-rules')
  @HttpCode(HttpStatus.OK)
  async listUsageRules() {
    return this.listCreditUsageRulesUseCase.execute();
  }
}

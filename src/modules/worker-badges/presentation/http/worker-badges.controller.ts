import { Controller, Get, HttpCode, HttpStatus, Query, UseGuards } from '@nestjs/common';
import { ListMyWorkerBadgesUseCase } from '../../application/use-cases/list-my-worker-badges.use-case';
import { ListWorkerBadgeCatalogUseCase } from '../../application/use-cases/list-worker-badge-catalog.use-case';
import { CurrentAuthUser } from '../../../auth/presentation/http/decorators/current-auth-user.decorator';
import type { AuthenticatedRequestUser } from '../../../auth/presentation/http/guards/jwt-auth.guard';
import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth.guard';
import { ListMyWorkerBadgesQueryDto } from './dto/list-my-worker-badges.query.dto';
import { ListWorkerBadgeCatalogQueryDto } from './dto/list-worker-badge-catalog.query.dto';

@Controller('worker/badges')
export class WorkerBadgesController {
  constructor(
    private readonly listWorkerBadgeCatalogUseCase: ListWorkerBadgeCatalogUseCase,
    private readonly listMyWorkerBadgesUseCase: ListMyWorkerBadgesUseCase,
  ) {}

  @Get('catalog')
  @HttpCode(HttpStatus.OK)
  async listCatalog(@Query() query: ListWorkerBadgeCatalogQueryDto) {
    return this.listWorkerBadgeCatalogUseCase.execute({
      roleScope: query.roleScope,
    });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async listMine(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Query() query: ListMyWorkerBadgesQueryDto,
  ) {
    return this.listMyWorkerBadgesUseCase.execute({
      userId: authUser.sub,
      role: authUser.role,
      status: query.status,
    });
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { ROLE_ADMIN, ROLE_SUPER_ADMIN } from '../../constants'
import { CurrentUser } from '../../decorators/current-user.decorator'
import { Roles } from '../../decorators/roles.decorator'
import { RolesGuard } from '../../guards/roles.guard'
import { Paginated, UserInterface } from '../../interfaces/user.interface'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CreateUserDto, QueryUserDto, UpdateUserDto } from './dto/users.dto'
import { UsersService } from './users.service'

@ApiTags('Users')
@ApiBearerAuth()
@ApiForbiddenResponse({ description: 'Role not allowed for this action' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(ROLE_ADMIN, ROLE_SUPER_ADMIN)
@Controller('/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  find(@Query() query: QueryUserDto): Promise<Paginated<UserInterface>> {
    return this.usersService.find(query)
  }

  @Get('/:id')
  findOne(@Param('id') id: string): Promise<UserInterface> {
    return this.usersService.findOne(id)
  }

  @Post()
  create(
    @CurrentUser() actor: UserInterface,
    @Body() body: CreateUserDto,
  ): Promise<UserInterface> {
    return this.usersService.create(actor, body)
  }

  @Patch('/:id')
  update(
    @CurrentUser() actor: UserInterface,
    @Param('id') id: string,
    @Body() body: UpdateUserDto,
  ): Promise<UserInterface> {
    return this.usersService.update(actor, id, body)
  }

  @Delete('/:id')
  remove(
    @CurrentUser() actor: UserInterface,
    @Param('id') id: string,
  ): Promise<{ deleted: boolean; id: string }> {
    return this.usersService.remove(actor, id)
  }
}

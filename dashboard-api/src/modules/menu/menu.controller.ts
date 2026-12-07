import { Controller, Get, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { CurrentUser } from '../../decorators/current-user.decorator'
import { UserInterface } from '../../interfaces/user.interface'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { MenuItem } from './menu.constants'
import { MenuService } from './menu.service'

@ApiTags('Menu')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('/menus')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get()
  getMenus(@CurrentUser() user: UserInterface): MenuItem[] {
    return this.menuService.getMenusByRoles(user.roles)
  }
}

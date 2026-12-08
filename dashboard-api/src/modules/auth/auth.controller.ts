import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOkResponse, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger'
import { CurrentUser } from '../../decorators/current-user.decorator'
import { UserInterface } from '../../interfaces/user.interface'
import { MenuItem } from '../menu/menu.constants'
import { MenuService } from '../menu/menu.service'
import { AuthResult, AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { UpdateProfileDto } from './dto/update-profile.dto'
import { JwtAuthGuard } from './jwt-auth.guard'

@ApiTags('Authentication')
@Controller('/authentication')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly menuService: MenuService,
  ) {}

  @Post('/login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Login complete: token, user and the menu for their roles' })
  @ApiUnauthorizedResponse({ description: 'INVALID_USERNAME_OR_PASSWORD' })
  login(@Body() body: LoginDto): Promise<AuthResult> {
    return this.authService.login(body)
  }

  @Get('/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  me(@CurrentUser() user: UserInterface): { user: UserInterface; menus: MenuItem[] } {
    return { user, menus: this.menuService.getMenusByRoles(user.roles) }
  }

  @Patch('/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Profile updated' })
  updateMe(@CurrentUser() user: UserInterface, @Body() body: UpdateProfileDto): Promise<UserInterface> {
    return this.authService.updateProfile(user._id, body)
  }
}

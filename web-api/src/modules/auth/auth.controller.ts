import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, UseGuards } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import { CurrentUser } from '../../decorators/current-user.decorator'
import { UserInterface } from '../../interfaces/user.interface'
import { AuthResult, AuthService } from './auth.service'
import { LoginDto, RegisterDto, UpdateProfileDto } from './dto/auth.dto'
import { JwtAuthGuard } from './jwt-auth.guard'

@ApiTags('Authentication')
@Controller('/authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/register')
  @ApiOkResponse({ description: 'Register complete' })
  @ApiConflictResponse({ description: 'USERNAME_ALREADY_EXISTS' })
  register(@Body() body: RegisterDto): Promise<AuthResult> {
    return this.authService.register(body)
  }

  @Post('/login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Login complete' })
  @ApiUnauthorizedResponse({ description: 'INVALID_USERNAME_OR_PASSWORD' })
  login(@Body() body: LoginDto): Promise<AuthResult> {
    return this.authService.login(body)
  }

  @Get('/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  me(@CurrentUser() user: UserInterface): UserInterface {
    return user
  }

  @Patch('/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Profile updated' })
  updateMe(@CurrentUser() user: UserInterface, @Body() body: UpdateProfileDto): Promise<UserInterface> {
    return this.authService.updateProfile(user._id, body)
  }
}

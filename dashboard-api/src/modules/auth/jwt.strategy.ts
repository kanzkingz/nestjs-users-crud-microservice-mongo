import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { DASHBOARD_ROLES, JWT_SCOPE, STATUS_ACTIVE } from '../../constants'
import { UserInterface } from '../../interfaces/user.interface'
import { AuthService } from './auth.service'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('authentication.secret'),
    })
  }

  /** Re-reads the user on every request, so role or status changes apply at once. */
  async validate(payload: { id: string; scope: string; iat: number }): Promise<UserInterface> {
    if (payload.scope !== JWT_SCOPE) throw new UnauthorizedException()
    const user = await this.authService.getById(payload.id).catch(() => null)
    if (!user) throw new UnauthorizedException()
    if (
      user.latestChangePassword &&
      new Date(user.latestChangePassword).getTime() > payload.iat * 1000
    ) {
      throw new UnauthorizedException()
    }
    if (user.status !== STATUS_ACTIVE) throw new ForbiddenException('USER_SUSPENDED')
    if (!user.roles?.some((role) => DASHBOARD_ROLES.includes(role))) {
      throw new ForbiddenException()
    }
    return user
  }
}

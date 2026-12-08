import { Inject, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ClientProxy } from '@nestjs/microservices'
import {
  DASHBOARD_ROLES,
  JWT_SCOPE,
  RMQ_USER_SERVICE,
  TCP_USER_SERVICE,
} from '../../constants'
import { USER_GET_BY_ID, USER_UPDATE, USER_VALIDATE_LOGIN } from '../../microservice.constants'
import { UserInterface } from '../../interfaces/user.interface'
import { sendToService } from '../../utils/send-to-service'
import { MenuItem } from '../menu/menu.constants'
import { MenuService } from '../menu/menu.service'
import { LoginDto } from './dto/login.dto'
import { UpdateProfileDto } from './dto/update-profile.dto'

export interface AuthResult {
  accessToken: string
  user: UserInterface
  menus: MenuItem[]
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(RMQ_USER_SERVICE) private readonly rmqUserService: ClientProxy,
    @Inject(TCP_USER_SERVICE) private readonly tcpUserService: ClientProxy,
    private readonly jwtService: JwtService,
    private readonly menuService: MenuService,
  ) {}

  // POST -> RMQ. Only admin / superAdmin can sign in to the dashboard.
  async login(body: LoginDto): Promise<AuthResult> {
    const user = await sendToService<UserInterface>(
      this.rmqUserService,
      USER_VALIDATE_LOGIN,
      { ...body, roles: DASHBOARD_ROLES },
    )
    return {
      accessToken: this.jwtService.sign({ id: user._id, scope: JWT_SCOPE }),
      user,
      menus: this.menuService.getMenusByRoles(user.roles),
    }
  }

  // GET -> TCP
  getById(id: string): Promise<UserInterface> {
    return sendToService<UserInterface>(this.tcpUserService, USER_GET_BY_ID, id)
  }

  /** Own profile fields and password only: roles and status stay with /users. */
  updateProfile(id: string, body: UpdateProfileDto): Promise<UserInterface> {
    const { name, email, mobile, location, avatar, password } = body
    return sendToService<UserInterface>(this.rmqUserService, USER_UPDATE, { id, name, email, mobile, location, avatar, password })
  }
}

import { Inject, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ClientProxy } from '@nestjs/microservices'
import { JWT_SCOPE, RMQ_USER_SERVICE, TCP_USER_SERVICE } from '../../constants'
import {
  USER_GET_BY_ID,
  USER_REGISTER,
  USER_UPDATE,
  USER_VALIDATE_LOGIN,
} from '../../microservice.constants'
import { UserInterface } from '../../interfaces/user.interface'
import { sendToService } from '../../utils/send-to-service'
import { LoginDto, RegisterDto, UpdateProfileDto } from './dto/auth.dto'

export interface AuthResult {
  accessToken: string
  user: UserInterface
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(RMQ_USER_SERVICE) private readonly rmqUserService: ClientProxy,
    @Inject(TCP_USER_SERVICE) private readonly tcpUserService: ClientProxy,
    private readonly jwtService: JwtService,
  ) {}

  createToken(user: UserInterface): AuthResult {
    return {
      accessToken: this.jwtService.sign({ id: user._id, scope: JWT_SCOPE }),
      user,
    }
  }

  // POST -> RMQ
  async register(body: RegisterDto): Promise<AuthResult> {
    const user = await sendToService<UserInterface>(this.rmqUserService, USER_REGISTER, body)
    return this.createToken(user)
  }

  // POST -> RMQ. Any active account can sign in to the user side (user, admin, superAdmin).
  async login(body: LoginDto): Promise<AuthResult> {
    const user = await sendToService<UserInterface>(
      this.rmqUserService,
      USER_VALIDATE_LOGIN,
      body,
    )
    return this.createToken(user)
  }

  // GET -> TCP
  getById(id: string): Promise<UserInterface> {
    return sendToService<UserInterface>(this.tcpUserService, USER_GET_BY_ID, id)
  }

  /** Users can change only their own profile fields, never roles, status or password here. */
  updateProfile(id: string, body: UpdateProfileDto): Promise<UserInterface> {
    const { name, email, mobile, location, avatar } = body
    return sendToService<UserInterface>(this.rmqUserService, USER_UPDATE, { id, name, email, mobile, location, avatar })
  }
}

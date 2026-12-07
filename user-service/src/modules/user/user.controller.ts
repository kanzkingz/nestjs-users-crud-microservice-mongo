import { Controller } from '@nestjs/common'
import { MessagePattern, Payload, Transport } from '@nestjs/microservices'
import {
  USER_CREATE,
  USER_DELETE,
  USER_FIND,
  USER_GET_BY_ID,
  USER_GET_BY_USERNAME,
  USER_REGISTER,
  USER_UPDATE,
  USER_VALIDATE_LOGIN,
} from '../../microservice.constants'
import { UserService } from './user.service'
import { User } from './user.schema'
import {
  Paginated,
  UserCreateBody,
  UserFindQuery,
  UserUpdateBody,
  ValidateLoginBody,
} from './user.interface'

/**
 * Serves both the user side (web-api) and the admin side (dashboard-api).
 * Reads are bound to TCP, writes to RabbitMQ.
 */
@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ---------- TCP: read (GET) ----------

  @MessagePattern(USER_GET_BY_ID, Transport.TCP)
  getById(@Payload() id: string): Promise<User> {
    return this.userService.getById(id)
  }

  @MessagePattern(USER_GET_BY_USERNAME, Transport.TCP)
  getByUsername(@Payload() username: string): Promise<User> {
    return this.userService.getByUsername(username)
  }

  @MessagePattern(USER_FIND, Transport.TCP)
  find(@Payload() query: UserFindQuery): Promise<Paginated<User>> {
    return this.userService.find(query)
  }

  // ---------- RMQ: write (POST / PATCH / DELETE) ----------

  @MessagePattern(USER_REGISTER, Transport.RMQ)
  register(@Payload() body: UserCreateBody): Promise<User> {
    return this.userService.register(body)
  }

  @MessagePattern(USER_VALIDATE_LOGIN, Transport.RMQ)
  validateLogin(@Payload() body: ValidateLoginBody): Promise<User> {
    return this.userService.validateLogin(body)
  }

  @MessagePattern(USER_CREATE, Transport.RMQ)
  create(@Payload() body: UserCreateBody): Promise<User> {
    return this.userService.create(body)
  }

  @MessagePattern(USER_UPDATE, Transport.RMQ)
  update(@Payload() body: UserUpdateBody): Promise<User> {
    return this.userService.update(body)
  }

  @MessagePattern(USER_DELETE, Transport.RMQ)
  delete(@Payload() id: string): Promise<{ deleted: boolean; id: string }> {
    return this.userService.delete(id)
  }
}

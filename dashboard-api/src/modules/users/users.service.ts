import { BadRequestException, ForbiddenException, Inject, Injectable } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import {
  CANNOT_ASSIGN_ROLES,
  CANNOT_CHANGE_OWN_ROLES_OR_STATUS,
  CANNOT_DELETE_YOURSELF,
  CANNOT_MANAGE_THIS_USER,
  RMQ_USER_SERVICE,
  ROLE_SUPER_ADMIN,
  ROLE_USER,
  TCP_USER_SERVICE,
} from '../../constants'
import {
  USER_CREATE,
  USER_DELETE,
  USER_FIND,
  USER_GET_BY_ID,
  USER_UPDATE,
} from '../../microservice.constants'
import { Paginated, UserInterface } from '../../interfaces/user.interface'
import { sendToService } from '../../utils/send-to-service'
import { CreateUserDto, QueryUserDto, UpdateUserDto } from './dto/users.dto'

/**
 * Permission rules:
 * - superAdmin can manage everyone and assign any role.
 * - admin can only manage plain users and can only assign the `user` role.
 * - nobody can delete themselves or change their own roles / status.
 */
@Injectable()
export class UsersService {
  constructor(
    @Inject(RMQ_USER_SERVICE) private readonly rmqUserService: ClientProxy,
    @Inject(TCP_USER_SERVICE) private readonly tcpUserService: ClientProxy,
  ) {}

  private isSuperAdmin(user: UserInterface): boolean {
    return user.roles.includes(ROLE_SUPER_ADMIN)
  }

  private assertCanManage(actor: UserInterface, target: UserInterface): void {
    if (this.isSuperAdmin(actor)) return
    const isPlainUser = target.roles.every((role) => role === ROLE_USER)
    if (!isPlainUser) throw new ForbiddenException(CANNOT_MANAGE_THIS_USER)
  }

  private assertCanAssignRoles(actor: UserInterface, roles?: string[]): void {
    if (!roles || this.isSuperAdmin(actor)) return
    if (roles.some((role) => role !== ROLE_USER)) {
      throw new ForbiddenException(CANNOT_ASSIGN_ROLES)
    }
  }

  // GET -> TCP
  find(query: QueryUserDto): Promise<Paginated<UserInterface>> {
    return sendToService(this.tcpUserService, USER_FIND, query)
  }

  // GET -> TCP
  findOne(id: string): Promise<UserInterface> {
    return sendToService(this.tcpUserService, USER_GET_BY_ID, id)
  }

  // POST -> RMQ
  create(actor: UserInterface, body: CreateUserDto): Promise<UserInterface> {
    this.assertCanAssignRoles(actor, body.roles)
    return sendToService(this.rmqUserService, USER_CREATE, body)
  }

  // PATCH -> RMQ
  async update(actor: UserInterface, id: string, body: UpdateUserDto): Promise<UserInterface> {
    const isSelf = actor._id === id
    if (isSelf && (body.roles || body.status)) {
      throw new BadRequestException(CANNOT_CHANGE_OWN_ROLES_OR_STATUS)
    }
    if (!isSelf) {
      const target = await this.findOne(id)
      this.assertCanManage(actor, target)
    }
    this.assertCanAssignRoles(actor, body.roles)
    return sendToService(this.rmqUserService, USER_UPDATE, { ...body, id })
  }

  // DELETE -> RMQ
  async remove(actor: UserInterface, id: string): Promise<{ deleted: boolean; id: string }> {
    if (actor._id === id) throw new BadRequestException(CANNOT_DELETE_YOURSELF)
    const target = await this.findOne(id)
    this.assertCanManage(actor, target)
    return sendToService(this.rmqUserService, USER_DELETE, id)
  }
}

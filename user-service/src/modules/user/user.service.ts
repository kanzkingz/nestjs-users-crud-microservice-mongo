import { HttpStatus, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { InjectModel } from '@nestjs/mongoose'
import bcrypt from 'bcryptjs'
import { Model, isValidObjectId } from 'mongoose'
import {
  DB_CONNECTION_NAME,
  INVALID_USERNAME_OR_PASSWORD,
  ROLE_USER,
  STATUS_SUSPENDED,
  USERNAME_ALREADY_EXISTS,
  USER_NOT_FOUND,
  USER_SUSPENDED,
} from '../../constants'
import { rpcError } from '../../utils/rpc-error'
import { User, UserDocument } from './user.schema'
import {
  Paginated,
  UserCreateBody,
  UserFindQuery,
  UserUpdateBody,
  ValidateLoginBody,
} from './user.interface'

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name, DB_CONNECTION_NAME)
    private readonly userModel: Model<UserDocument>,
    private readonly config: ConfigService,
  ) {}

  hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.config.get('authentication.hashSize'))
  }

  async getById(id: string): Promise<User> {
    if (!isValidObjectId(id)) throw rpcError(HttpStatus.NOT_FOUND, USER_NOT_FOUND)
    const user = await this.userModel.findById(id).lean()
    if (!user) throw rpcError(HttpStatus.NOT_FOUND, USER_NOT_FOUND)
    return user
  }

  async getByUsername(username: string): Promise<User> {
    const user = await this.userModel
      .findOne({ username: `${username}`.toLowerCase() })
      .lean()
    if (!user) throw rpcError(HttpStatus.NOT_FOUND, USER_NOT_FOUND)
    return user
  }

  async find(query: UserFindQuery = {}): Promise<Paginated<User>> {
    const page = Math.max(Number(query.page) || 1, 1)
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100)
    const filter: Record<string, any> = {}
    if (query.role) filter.roles = query.role
    if (query.status) filter.status = query.status
    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), 'i')
      filter.$or = [{ username: regex }, { name: regex }, { email: regex }]
    }
    const [items, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-avatar') // keep list payloads small
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.userModel.countDocuments(filter),
    ])
    return { items, total, page, limit }
  }

  async create(body: UserCreateBody): Promise<User> {
    const exists = await this.userModel.exists({
      username: `${body.username}`.toLowerCase(),
    })
    if (exists) throw rpcError(HttpStatus.CONFLICT, USERNAME_ALREADY_EXISTS)
    try {
      const user = await this.userModel.create({
        ...body,
        roles: body.roles?.length ? body.roles : [ROLE_USER],
        password: await this.hashPassword(body.password),
      })
      return this.getById(user._id.toString())
    } catch (error) {
      const err = error as { code?: number; message?: string } | undefined
      if (err?.code === 11000) {
        throw rpcError(HttpStatus.CONFLICT, USERNAME_ALREADY_EXISTS)
      }
      throw rpcError(HttpStatus.BAD_REQUEST, err?.message)
    }
  }

  /** Self sign-up from the user side: always a plain `user`. */
  register(body: UserCreateBody): Promise<User> {
    const { username, password, name, email } = body
    return this.create({ username, password, name, email, roles: [ROLE_USER] })
  }

  async update(body: UserUpdateBody): Promise<User> {
    const { id, password, ...fields } = body
    await this.getById(id)
    const update: Record<string, any> = { ...fields }
    if (password) {
      update.password = await this.hashPassword(password)
      update.latestChangePassword = new Date()
    }
    try {
      await this.userModel.updateOne({ _id: id }, { $set: update }, { runValidators: true })
    } catch (error) {
      throw rpcError(HttpStatus.BAD_REQUEST, (error as Error | undefined)?.message)
    }
    return this.getById(id)
  }

  async delete(id: string): Promise<{ deleted: boolean; id: string }> {
    await this.getById(id)
    await this.userModel.deleteOne({ _id: id })
    return { deleted: true, id }
  }

  async validateLogin(body: ValidateLoginBody): Promise<User> {
    const user = await this.userModel
      .findOne({ username: `${body.username}`.toLowerCase() })
      .select('+password')
      .lean()
    const isMatch = user && (await bcrypt.compare(`${body.password}`, user.password))
    if (!isMatch) {
      throw rpcError(HttpStatus.UNAUTHORIZED, INVALID_USERNAME_OR_PASSWORD)
    }
    if (body.roles?.length && !user.roles.some((r) => body.roles.includes(r))) {
      // same message as a wrong password, so roles can't be probed
      throw rpcError(HttpStatus.UNAUTHORIZED, INVALID_USERNAME_OR_PASSWORD)
    }
    if (user.status === STATUS_SUSPENDED) {
      throw rpcError(HttpStatus.FORBIDDEN, USER_SUSPENDED)
    }
    await this.userModel.updateOne({ _id: user._id }, { latestLogin: new Date() })
    return this.getById(user._id.toString())
  }

  countByRole(role: string): Promise<number> {
    return this.userModel.countDocuments({ roles: role })
  }
}

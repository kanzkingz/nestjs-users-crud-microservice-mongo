import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ROLE_SUPER_ADMIN } from '../../constants'
import { UserService } from './user.service'

/** Creates the first super admin when the database has none. */
@Injectable()
export class UserInitialize implements OnApplicationBootstrap {
  private readonly logger = new Logger(UserInitialize.name)

  constructor(
    private readonly userService: UserService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const count = await this.userService.countByRole(ROLE_SUPER_ADMIN)
    if (count > 0) return
    const { username, password } = this.config.get('seed')
    await this.userService.create({
      username,
      password,
      name: 'Super Admin',
      roles: [ROLE_SUPER_ADMIN],
    })
    this.logger.log(`Seeded super admin "${username}"`)
  }
}

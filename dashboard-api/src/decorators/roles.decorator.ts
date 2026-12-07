import { SetMetadata } from '@nestjs/common'

export const ROLES_KEY = 'roles'

/** Allow the route when the user has at least one of these roles. */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles)

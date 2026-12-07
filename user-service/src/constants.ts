export const PREFIX = 'crud-users'
export const USER_SERVICE = 'user-service'

export const DB_CONNECTION_NAME = 'user'

export const ROLE_USER = 'user'
export const ROLE_ADMIN = 'admin'
export const ROLE_SUPER_ADMIN = 'superAdmin'
export const ROLES = [ROLE_USER, ROLE_ADMIN, ROLE_SUPER_ADMIN]

export const STATUS_ACTIVE = 'active'
export const STATUS_SUSPENDED = 'suspended'
export const STATUSES = [STATUS_ACTIVE, STATUS_SUSPENDED]

// error messages
export const USER_NOT_FOUND = 'USER_NOT_FOUND'
export const USERNAME_ALREADY_EXISTS = 'USERNAME_ALREADY_EXISTS'
export const INVALID_USERNAME_OR_PASSWORD = 'INVALID_USERNAME_OR_PASSWORD'
export const USER_SUSPENDED = 'USER_SUSPENDED'
export const INVALID_ROLES = 'INVALID_ROLES'

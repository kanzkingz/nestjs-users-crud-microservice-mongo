export const PREFIX = 'crud-users'
export const USER_SERVICE = 'user-service'
export const RMQ_USER_SERVICE = 'RMQ_USER_SERVICE'
export const TCP_USER_SERVICE = 'TCP_USER_SERVICE'

export const JWT_SCOPE = 'dashboard'

export const ROLE_USER = 'user'
export const ROLE_ADMIN = 'admin'
export const ROLE_SUPER_ADMIN = 'superAdmin'
export const ROLES = [ROLE_USER, ROLE_ADMIN, ROLE_SUPER_ADMIN]
/** Roles allowed to sign in to the dashboard. */
export const DASHBOARD_ROLES = [ROLE_ADMIN, ROLE_SUPER_ADMIN]

export const STATUS_ACTIVE = 'active'
export const STATUS_SUSPENDED = 'suspended'
export const STATUSES = [STATUS_ACTIVE, STATUS_SUSPENDED]

// error messages
export const CANNOT_MANAGE_THIS_USER = 'CANNOT_MANAGE_THIS_USER'
export const CANNOT_ASSIGN_ROLES = 'CANNOT_ASSIGN_ROLES'
export const CANNOT_DELETE_YOURSELF = 'CANNOT_DELETE_YOURSELF'
export const CANNOT_CHANGE_OWN_ROLES_OR_STATUS = 'CANNOT_CHANGE_OWN_ROLES_OR_STATUS'

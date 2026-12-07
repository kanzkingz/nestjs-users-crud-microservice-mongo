// Message patterns: `<service>.<module>.<method>`, same style as huaysom.

// ---- TCP (read / GET) ----
export const USER_GET_BY_ID = 'user.user.getById'
export const USER_GET_BY_USERNAME = 'user.user.getByUsername'
export const USER_FIND = 'user.user.find'

// ---- RMQ (write / POST, PATCH, DELETE) ----
export const USER_REGISTER = 'user.user.register'
export const USER_VALIDATE_LOGIN = 'user.auth.validateLogin'
export const USER_CREATE = 'user.user.create'
export const USER_UPDATE = 'user.user.update'
export const USER_DELETE = 'user.user.delete'

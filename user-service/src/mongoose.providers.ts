import { User, UserSchema } from './modules/user/user.schema'

export const models = [
  {
    name: User.name,
    schema: UserSchema,
  },
]

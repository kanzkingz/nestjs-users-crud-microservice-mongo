import { ExecutionContext, createParamDecorator } from '@nestjs/common'

/** The user that JwtStrategy.validate() attached to the request. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user,
)

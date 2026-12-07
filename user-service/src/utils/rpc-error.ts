import { HttpStatus } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'

/**
 * Errors crossing the microservice boundary carry { statusCode, message },
 * so the API gateways can turn them back into HTTP errors.
 */
export const rpcError = (statusCode: HttpStatus, message: string) =>
  new RpcException({ statusCode, message })

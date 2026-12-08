import { HttpException, HttpStatus } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { TimeoutError, firstValueFrom, timeout } from 'rxjs'

/**
 * Sends a message to a microservice and turns its { statusCode, message }
 * error back into an HTTP exception.
 */
export async function sendToService<T>(
  client: ClientProxy,
  pattern: string,
  data: unknown,
  timeoutMs = 10000,
): Promise<T> {
  try {
    return await firstValueFrom(client.send<T>(pattern, data).pipe(timeout(timeoutMs)))
  } catch (error) {
    if (error instanceof TimeoutError) {
      throw new HttpException('SERVICE_TIMEOUT', HttpStatus.GATEWAY_TIMEOUT)
    }
    // RPC errors arrive as { error: { statusCode, message } } or as the payload itself
    const err = ((error as { error?: unknown } | undefined)?.error ?? error) as
      | { statusCode?: unknown; message?: unknown }
      | undefined
    const status =
      typeof err?.statusCode === 'number' ? err.statusCode : HttpStatus.SERVICE_UNAVAILABLE
    const message =
      typeof err?.message === 'string' ? err.message : 'SERVICE_UNAVAILABLE'
    throw new HttpException(message, status)
  }
}

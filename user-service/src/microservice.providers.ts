import { MicroserviceOptions, Transport } from '@nestjs/microservices'

/**
 * Same queue naming as huaysom: `<prefix>-<provider>-<env>`,
 * with `$USER-` added outside production so developers don't share queues.
 */
export const getQueueName = (provider: string, prefix = ''): string => {
  const env = process.env.NODE_ENV || 'development'
  let queue = `${provider}-${env}`
  if (env !== 'production' && process.env.USER) {
    queue = `${process.env.USER}-${queue}`
  }
  return prefix ? `${prefix}-${queue}` : queue
}

export const makeRMQService = (
  name: string,
  prefix = '',
  prefetchCount: number = null,
  noAck = true,
): MicroserviceOptions => {
  const options: Record<string, any> = {
    noAck,
    queue: getQueueName(name, prefix),
    urls: [process.env.RMQ || 'amqp://guest:guest@localhost:5672'],
    // RabbitMQ 4+ rejects transient (durable: false) shared queues
    queueOptions: { durable: true },
  }
  if (prefetchCount) options.prefetchCount = prefetchCount
  return { transport: Transport.RMQ, options }
}

export const makeTCPService = (): MicroserviceOptions => ({
  transport: Transport.TCP,
  options: {
    host: process.env.TCP_HOST || '127.0.0.1',
    port: parseInt(process.env.TCP_PORT, 10) || 4003,
  },
})

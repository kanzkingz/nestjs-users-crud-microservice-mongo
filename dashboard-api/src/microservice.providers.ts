import { ClientProvider, Transport } from '@nestjs/microservices'

/** Must match user-service's queue naming: `<prefix>-[$USER-]<provider>-<env>`. */
export const getQueueName = (provider: string, prefix = ''): string => {
  const env = process.env.NODE_ENV || 'development'
  let queue = `${provider}-${env}`
  if (env !== 'production' && process.env.USER) {
    queue = `${process.env.USER}-${queue}`
  }
  return prefix ? `${prefix}-${queue}` : queue
}

/** RabbitMQ client: used for writes (POST / PATCH / DELETE). */
export const makeRMQClient = (queue: string, prefix = ''): ClientProvider => ({
  transport: Transport.RMQ,
  options: {
    queue: getQueueName(queue, prefix),
    urls: [process.env.RMQ || 'amqp://guest:guest@localhost:5672'],
    // RabbitMQ 4+ rejects transient (durable: false) shared queues
    queueOptions: { durable: true },
  },
})

/** TCP client: used for reads (GET). */
export const makeTCPClient = (): ClientProvider => ({
  transport: Transport.TCP,
  options: {
    host: process.env.USER_SERVICE_TCP_HOST || '127.0.0.1',
    port: parseInt(process.env.USER_SERVICE_TCP_PORT, 10) || 4003,
  },
})

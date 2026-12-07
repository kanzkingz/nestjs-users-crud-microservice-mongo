import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './modules/app/app.module'
import { PREFIX, USER_SERVICE } from './constants'
import {
  getQueueName,
  makeRMQService,
  makeTCPService,
} from './microservice.providers'

async function bootstrap() {
  const port = parseInt(process.env.PORT, 10) || 3003
  const app = await NestFactory.create(AppModule)
  const logger = new Logger('UserService')

  // TCP microservice: read requests (GET)
  app.connectMicroservice(makeTCPService(), { inheritAppConfig: true })
  // RMQ microservice: write requests (POST / PATCH / DELETE)
  app.connectMicroservice(makeRMQService(USER_SERVICE, PREFIX), {
    inheritAppConfig: true,
  })

  await app.startAllMicroservices()
  await app.listen(port)
  logger.log(`
      Application User Service listen on port ${port}
      Consumer TCP on ${process.env.TCP_HOST || '127.0.0.1'}:${process.env.TCP_PORT || 4003}
      Consumer RMQ with queue name
       - ${getQueueName(USER_SERVICE, PREFIX)}
  `)
}

bootstrap()

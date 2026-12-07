import { Global, Module } from '@nestjs/common'
import { ClientsModule } from '@nestjs/microservices'
import { PREFIX, RMQ_USER_SERVICE, TCP_USER_SERVICE, USER_SERVICE } from '../../constants'
import { makeRMQClient, makeTCPClient } from '../../microservice.providers'

/**
 * Two clients for the same user-service:
 * - TCP_USER_SERVICE for GET requests
 * - RMQ_USER_SERVICE for POST / PATCH / DELETE requests
 */
@Global()
@Module({
  imports: [
    ClientsModule.registerAsync([
      { name: TCP_USER_SERVICE, useFactory: () => makeTCPClient() },
      {
        name: RMQ_USER_SERVICE,
        useFactory: () => makeRMQClient(USER_SERVICE, PREFIX),
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class MicroserviceModule {}

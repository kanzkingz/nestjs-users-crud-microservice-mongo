import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import configuration from '../../config/configuration'
import { AuthModule } from '../auth/auth.module'
import { MicroserviceModule } from '../microservice/microservice.module'
import { AppController } from './app.controller'

@Module({
  imports: [
    ConfigModule.forRoot({ load: [configuration], isGlobal: true }),
    MicroserviceModule,
    AuthModule,
  ],
  controllers: [AppController],
})
export class AppModule {}

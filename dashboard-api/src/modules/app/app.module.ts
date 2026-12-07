import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import configuration from '../../config/configuration'
import { AuthModule } from '../auth/auth.module'
import { MenuModule } from '../menu/menu.module'
import { MicroserviceModule } from '../microservice/microservice.module'
import { UsersModule } from '../users/users.module'
import { AppController } from './app.controller'

@Module({
  imports: [
    ConfigModule.forRoot({ load: [configuration], isGlobal: true }),
    MicroserviceModule,
    AuthModule,
    MenuModule,
    UsersModule,
  ],
  controllers: [AppController],
})
export class AppModule {}

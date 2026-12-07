import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { MongooseModule } from '@nestjs/mongoose'
import configuration from '../../config/configuration'
import { DB_CONNECTION_NAME } from '../../constants'
import { UserModule } from '../user/user.module'
import { AppController } from './app.controller'

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      connectionName: DB_CONNECTION_NAME,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get('database.uri'),
        dbName: config.get('database.dbName'),
      }),
    }),
    UserModule,
  ],
  controllers: [AppController],
})
export class AppModule {}

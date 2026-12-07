import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { DB_CONNECTION_NAME } from '../../constants'
import { models } from '../../mongoose.providers'
import { UserController } from './user.controller'
import { UserService } from './user.service'
import { UserInitialize } from './initialize'

@Module({
  imports: [MongooseModule.forFeature(models, DB_CONNECTION_NAME)],
  providers: [UserService, UserInitialize],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}

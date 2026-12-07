import { Logger, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './modules/app/app.module'
import { setupSwagger } from './swagger'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const config = app.get(ConfigService)
  const port = config.get<number>('port')

  app.enableCors({ origin: config.get<string[]>('corsOrigins'), credentials: true })
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  )
  setupSwagger(app, 'Dashboard API (admin side)')

  await app.listen(port)
  new Logger('DashboardApi').log(`
      Application Dashboard API listen on port ${port}
      Swagger: http://localhost:${port}/docs
  `)
}

bootstrap()

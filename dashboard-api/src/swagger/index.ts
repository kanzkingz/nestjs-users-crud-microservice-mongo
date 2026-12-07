import { INestApplication } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

export const setupSwagger = (app: INestApplication, title: string): void => {
  const config = new DocumentBuilder()
    .setTitle(title)
    .setVersion('1.0.0')
    .addBearerAuth()
    .build()
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, config))
}

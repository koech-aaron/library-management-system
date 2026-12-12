
import dotenv from "dotenv";

dotenv.config();

import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable global request validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );

  // Enable Cross-Origin Resource Sharing
  app.enableCors();

  // Use the hosting provider's assigned port in production.
  const port = Number(process.env.PORT) || 3000;

  await app.listen(port, "0.0.0.0");

  console.log(`Library Management API is running on port ${port}`);
}

bootstrap();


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

  await app.listen(3000);

  console.log("Library Management API is running on port 3000");
}

bootstrap();

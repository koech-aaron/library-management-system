import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { GenresModule } from "./genres/genres.module";
import { AuthModule } from "./auth/auth.module";
import { BooksModule } from "./books/books.module";
import { UsersModule } from "./users/users.module";
import { ReadingListModule } from './reading-list/reading-list.module';

@Module({
  imports: [
    PrismaModule,
    GenresModule,
    AuthModule,
    BooksModule,
    UsersModule,
    ReadingListModule,
  ],
})
export class AppModule {}
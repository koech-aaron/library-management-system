
import { Module } from "@nestjs/common";
import { BookingsController } from "./bookings.controller";
import { BookingsService } from "./bookings.service";
import { PrismaModule } from "../prisma/prisma.module";
import { RolesGuard } from "../auth/roles.guard";

@Module({
  imports: [PrismaModule],
  controllers: [BookingsController],
  providers: [BookingsService, RolesGuard],
})
export class BookingsModule {}

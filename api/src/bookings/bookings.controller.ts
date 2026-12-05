
import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { BookingsService } from "./bookings.service";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string
    role: string;
  };
}

@Controller("bookings")
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // A logged-in user can create a booking.
  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(req.user.userId, dto);
  }

  // Only librarians can view all bookings.
  @Get()
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  findAll() {
    return this.bookingsService.findAll();
  }
}

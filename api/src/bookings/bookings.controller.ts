
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { BookingsService } from "./bookings.service";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { UpdateBookingStatusDto } from "./dto/update-booking-status.dto";

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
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

  // A logged-in user can view their own bookings.
  @Get("mine")
  findMine(@Req() req: AuthenticatedRequest) {
    return this.bookingsService.findMine(req.user.userId);
  }

  // Only librarians can view all bookings.
  @Get()
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  findAll() {
    return this.bookingsService.findAll();
  }

  // Only librarians can update booking status.
  @Patch(":id/status")
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateBookingStatusDto,
  ) {
    return this.bookingsService.updateStatus(id, dto.status);
  }
}

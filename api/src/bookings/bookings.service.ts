
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { BookingStatus } from "../../generated/prisma/client";

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    // Convert the supplied date and times into Date objects.
    const dateOnly = dto.date.slice(0, 10);
    const bookingDate = new Date(`${dateOnly}T00:00:00.000Z`);
    const startTime = new Date(`${dateOnly}T${dto.startTime}:00.000Z`);
    const endTime = new Date(`${dateOnly}T${dto.endTime}:00.000Z`);

    // Make sure the end time is later than the start time.
    if (endTime <= startTime) {
      throw new BadRequestException(
        "End time must be later than start time.",
      );
    }

    // Check that the requested space exists.
    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException("Space not found.");
    }

    // Look for an existing booking that overlaps this time.
    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: bookingDate,
        status: {
          not: BookingStatus.CANCELLED,
        },
        startTime: {
          lt: endTime,
        },
        endTime: {
          gt: startTime,
        },
      },
    });

    // Reject the booking if an overlap was found.
    if (conflictingBooking) {
      throw new ConflictException(
        "This space is already booked during the selected time.",
      );
    }

    // Create the booking if there is no conflict.
    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime,
        endTime,
      },
      include: {
        space: true,
      },
    });
  }

  // Used by librarians to view all bookings.
  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        date: "desc",
      },
    });
  }
}

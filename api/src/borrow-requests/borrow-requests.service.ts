import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { BorrowStatus, Prisma } from "../../generated/prisma/client";
import { calculateFine } from "./fine-calculator";

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const readingListItem = await this.prisma.readingListItem.findUnique({
      where: {
        userId_bookId: {
          userId,
          bookId: dto.bookId,
        },
      },
    });

    if (!readingListItem) {
      throw new BadRequestException(
        "Book must be in your reading list before requesting to borrow it.",
      );
    }

    const existingRequest = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: {
          in: [BorrowStatus.PENDING, BorrowStatus.APPROVED],
        },
      },
    });

    if (existingRequest) {
      throw new BadRequestException(
        "You already have an active borrowing request for this book.",
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
      },
      include: {
        book: true,
      },
    });
  }


async findMine(userId: string) {
  return this.prisma.borrowRequest.findMany({
    where: { userId },
    include: {
      book: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}


  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async updateStatus(id: string, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException("Borrow request not found.");
    }

    if (
      status === BorrowStatus.RETURNED &&
      request.status !== BorrowStatus.APPROVED
    ) {
      throw new BadRequestException(
        "Only approved borrowing requests can be returned.",
      );
    }

    const data: {
  status: BorrowStatus;
  dueDate?: Date;
  returnDate?: Date;
  fineAmount?: number;
} = { status };

    if (status === BorrowStatus.APPROVED) {
  data.dueDate = new Date(
    Date.now() + 14 * 24 * 60 * 60 * 1000,
  );
  data.fineAmount = 0;
}

    if (status === BorrowStatus.RETURNED) {
      const returnDate = new Date();

      if (!request.dueDate) {
        throw new BadRequestException(
          "A due date must be assigned before returning this book.",
        );
      }

      data.returnDate = returnDate;
      data.fineAmount = calculateFine(
        request.dueDate,
        returnDate,
        50,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: {
        user: true,
        book: true,
      },
    });
  }
}

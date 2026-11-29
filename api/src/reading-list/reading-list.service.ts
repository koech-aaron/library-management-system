
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReadingListService {
  constructor(private prisma: PrismaService) {}

  // Get a user's reading list
  async getReadingList(userId: string) {
    return this.prisma.readingListItem.findMany({
      where: { userId },
      include: {
        book: {
          include: {
            genre: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // Merge guest reading list with account reading list
  async mergeReadingList(userId: string, bookIds: string[]) {
    const uniqueBookIds = [...new Set(bookIds)];

    if (uniqueBookIds.length > 0) {
      const existingBooks = await this.prisma.book.findMany({
        where: {
          id: { in: uniqueBookIds },
        },
        select: { id: true },
      });

      const validBookIds = existingBooks.map((book) => book.id);

      await this.prisma.readingListItem.createMany({
        data: validBookIds.map((bookId) => ({
          userId,
          bookId,
        })),
        skipDuplicates: true,
      });
    }

    return this.getReadingList(userId);
  }

  // Remove a book from a user's reading list
  async removeBook(userId: string, bookId: string) {
    const result = await this.prisma.readingListItem.deleteMany({
      where: {
        userId,
        bookId,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException("Book not found in your reading list");
    }

    return { message: "Book removed from reading list successfully" };
  }

  // Clear a user's entire reading list
  async clearReadingList(userId: string) {
    await this.prisma.readingListItem.deleteMany({
      where: { userId },
    });

    return { message: "Reading list cleared successfully" };
  }
}

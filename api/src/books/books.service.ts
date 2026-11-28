
import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  // Create a new book
  async create(data: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: data.genreId },
    });

    if (!genre) {
      throw new NotFoundException("Genre not found");
    }

    return this.prisma.book.create({
      data,
      include: { genre: true },
    });
  }

  // Retrieve books with filtering, searching and pagination
  async findAll(
    genreId?: string,
    search?: string,
    page = 1,
    limit = 20,
  ) {
    const where = {
      ...(genreId && { genreId }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { author: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { title: "asc" },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: books,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Retrieve one book by ID
  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  // Update an existing book
  async update(id: string, data: UpdateBookDto) {
    await this.findOne(id);

    if (data.genreId) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: data.genreId },
      });

      if (!genre) {
        throw new NotFoundException("Genre not found");
      }
    }

    return this.prisma.book.update({
      where: { id },
      data,
      include: { genre: true },
    });
  }

  // Delete a book
  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.book.delete({
      where: { id },
    });
  }
}

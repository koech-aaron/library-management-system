
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  UseGuards,
} from "@nestjs/common";

import { BooksService } from "./books.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";

import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

@Controller("books")
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  // GET /books - Retrieve books with filtering and pagination
  @Get()
  findAll(
    @Query("genreId") genreId?: string,
    @Query("search") search?: string,
    @Query("page", new ParseIntPipe({ optional: true })) page = 1,
    @Query("limit", new ParseIntPipe({ optional: true })) limit = 10,
  ) {
    return this.booksService.findAll(genreId, search, page, limit);
  }

  // GET /books/:id - Retrieve one book
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.booksService.findOne(id);
  }

  // POST /books - Create a book (Librarian only)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("LIBRARIAN")
  create(@Body() data: CreateBookDto) {
    return this.booksService.create(data);
  }

  // PATCH /books/:id - Update a book (Librarian only)
  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("LIBRARIAN")
  update(
    @Param("id") id: string,
    @Body() data: UpdateBookDto,
  ) {
    return this.booksService.update(id, data);
  }

  // DELETE /books/:id - Delete a book (Librarian only)
  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("LIBRARIAN")
  remove(@Param("id") id: string) {
    return this.booksService.remove(id);
  }
}

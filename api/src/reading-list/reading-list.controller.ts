
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { ReadingListService } from "./reading-list.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
    role: string;
  };
}

@Controller("reading-list")
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(private readingListService: ReadingListService) {}

  // Get the logged-in user's reading list
  @Get()
  getReadingList(@Req() req: AuthenticatedRequest) {
    return this.readingListService.getReadingList(req.user.userId);
  }

  // Merge guest reading list into the account
  @Post("merge")
  mergeReadingList(
    @Req() req: AuthenticatedRequest,
    @Body("bookIds") bookIds: string[],
  ) {
    return this.readingListService.mergeReadingList(
      req.user.userId,
      Array.isArray(bookIds) ? bookIds : [],
    );
  }

  // Remove a book
  @Delete(":bookId")
  removeBook(
    @Req() req: AuthenticatedRequest,
    @Param("bookId") bookId: string,
  ) {
    return this.readingListService.removeBook(req.user.userId, bookId);
  }

  // Clear the reading list
  @Delete()
  clearReadingList(@Req() req: AuthenticatedRequest) {
    return this.readingListService.clearReadingList(req.user.userId);
  }
}
